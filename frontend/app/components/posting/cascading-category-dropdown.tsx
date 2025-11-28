import React, { useCallback, useState, useEffect, useMemo } from "react";
import { StyleSheet, View, TextInput, useColorScheme, Platform } from "react-native";
import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "@/lib/auth-context";
import { Sparkles } from "lucide-react-native";

type Category = {
  category_path: string;
  category_name: string;
  attributes: string[];
};

type CategoryLevel = {
  categories: Category[];
  selectedPath: string;
  label: string;
};

type AttributeValue = {
  name: string;
  value_id: string;
};

type AttributeDefinition = {
  attribute_id: string;
  attribute_name: string;
  values: AttributeValue[] | null;
};

type Props = {
  value?: string;
  onChange?: (categoryPath: string) => void;
  onAttributesChange?: (attributes: Record<string, string>) => void;
  // Current attribute values, e.g. from AI autofill. Keys must be attribute_ids, values are value_ids.
  attributes?: Record<string, string>;
  showAiSuggested?: boolean;
};

export default function CascadingCategoryDropdown({
  value,
  onChange,
  attributes,
  onAttributesChange,
  showAiSuggested = false,
}: Props) {
  const { auth } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [levels, setLevels] = useState<CategoryLevel[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [attributeDefinitions, setAttributeDefinitions] = useState<
    AttributeDefinition[]
  >([]);
  const [attributeValues, setAttributeValues] = useState<
    Record<string, string>
  >({});

  const fetchCategories = useCallback(
    async (categoryPath?: string) => {
      try
      {
        const url = categoryPath
          ? `https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/categories?category_path=${categoryPath}`
          : "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/categories";

        const res = await fetch(url, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        });

        if (!res.ok)
        {
          const text = await res.text();
          throw new Error(`Get categories failed: ${res.status} ${text}`);
        }

        const data = await res.json();
        return data;
      } catch (error)
      {
        console.error("Get categories", error);
        return [];
      }
    },
    [auth.accessToken]
  );

  const fetchAttributes = useCallback(
    async (attributeIds: string[]) => {
      if (attributeIds.length === 0) return [];
      try
      {
        const url = `https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/attributes?attribute_ids=${attributeIds.join(
          ","
        )}`;
        const res = await fetch(url, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        });

        if (!res.ok)
        {
          const text = await res.text();
          throw new Error(`Get attributes failed: ${res.status} ${text}`);
        }

        return await res.json();
      } catch (error)
      {
        console.error("Get attributes", error);
        return [];
      }
    },
    [auth.accessToken]
  );

  const getLabelForLevel = (
    levelIndex: number,
    parentPath?: string
  ): string => {
    if (levelIndex === 0) return "Category";

    const pathParts = parentPath?.split(".") || [];
    const depth = pathParts.length;

    if (depth === 1) return "Subcategory";
    if (depth === 2) return "Specific Type";
    return `Level ${depth + 1}`;
  };

  const initializeFromValue = useCallback(
    async (initialValue: string) => {
      const pathParts = initialValue.split(".");
      const newLevels: CategoryLevel[] = [];

      // Fetch top-level categories
      const topCategories = await fetchCategories();
      if (topCategories.length === 0) return;

      newLevels.push({
        categories: topCategories,
        selectedPath: pathParts[0],
        label: "Category",
      });

      // Fetch each subsequent level based on the path parts
      for (let i = 1; i < pathParts.length; i++)
      {
        const parentPath = pathParts.slice(0, i).join(".");
        const subCategories = await fetchCategories(parentPath);

        if (subCategories.length > 0)
        {
          const currentPath = pathParts.slice(0, i + 1).join(".");
          newLevels.push({
            categories: subCategories,
            selectedPath: currentPath,
            label: getLabelForLevel(i, parentPath),
          });
        }
      }

      // Check if there are more subcategories for the full path
      const lastCategories = await fetchCategories(initialValue);
      if (lastCategories.length > 0)
      {
        newLevels.push({
          categories: lastCategories,
          selectedPath: "",
          label: getLabelForLevel(pathParts.length, initialValue),
        });
      }

      setLevels(newLevels);
      setIsInitialized(true);
    },
    [fetchCategories]
  );

  const initializeTopLevel = useCallback(async () => {
    const topCategories = await fetchCategories();
    if (topCategories.length > 0)
    {
      setLevels([
        {
          categories: topCategories,
          selectedPath: topCategories[0].category_path,
          label: "Category",
        },
      ]);
      if (onChange)
      {
        onChange(topCategories[0].category_path);
      }
    }
    setIsInitialized(true);
  }, [fetchCategories, onChange]);

  useEffect(() => {
    if (!isInitialized)
    {
      if (value)
      {
        initializeFromValue(value);
      } else
      {
        initializeTopLevel();
      }
    }
  }, [value, isInitialized, initializeFromValue, initializeTopLevel]);

  const handleSelectionChange = async (
    levelIndex: number,
    selectedPath: string
  ) => {
    // Update the current level's selection
    const newLevels = levels.slice(0, levelIndex + 1);
    newLevels[levelIndex] = {
      ...newLevels[levelIndex],
      selectedPath,
    };

    // Fetch subcategories for the selected item
    const subCategories = await fetchCategories(selectedPath);

    // If there are subcategories, add a new level
    if (subCategories.length > 0)
    {
      newLevels.push({
        categories: subCategories,
        selectedPath: subCategories[0].category_path,
        label: getLabelForLevel(levelIndex + 1, selectedPath),
      });

      // Update state and callback with the first subcategory
      setLevels(newLevels);
      if (onChange)
      {
        onChange(subCategories[0].category_path);
      }
    } else
    {
      // No more subcategories, this is the final selection
      setLevels(newLevels);
      if (onChange)
      {
        onChange(selectedPath);
      }
    }
  };

  const currentCategoryPath = useMemo(() => {
    if (levels.length === 0) return null;
    return levels[levels.length - 1].selectedPath;
  }, [levels]);

  useEffect(() => {
    // Wait until the category levels are initialized before touching attributes.
    if (!isInitialized)
    {
      return;
    }

    const updateAttributes = async () => {
      if (!currentCategoryPath || levels.length === 0)
      {
        // Category not resolved yet; don't modify attributes.
        return;
      }

      const currentLevel = levels[levels.length - 1];
      const selectedCategory = currentLevel.categories.find(
        (c) => c.category_path === currentCategoryPath
      );

      // Only fetch if the path has actually changed (handled by dependency array)
      // and we have attributes.
      if (
        selectedCategory?.attributes &&
        selectedCategory.attributes.length > 0
      )
      {
        // Clear local values initially
        setAttributeValues({});

        const definitions = await fetchAttributes(selectedCategory.attributes);
        setAttributeDefinitions(definitions);

        // Initialize values:
        // - Prefer any existing values passed in via props (e.g. AI autofill)
        // - Fallback to the first valid value for attributes that don't have a value yet
        const newValues: Record<string, string> = {};
        definitions.forEach((attr: AttributeDefinition) => {
          const existingValueId = attributes?.[attr.attribute_id];
          const allowedValues = attr.values ?? [];
          const allowedValueIds = allowedValues.map((v) => v.value_id);

          if (existingValueId && allowedValueIds.includes(existingValueId))
          {
            newValues[attr.attribute_id] = existingValueId;
          } else if (allowedValues.length > 0)
          {
            newValues[attr.attribute_id] = allowedValues[0].value_id;
          }
        });
        setAttributeValues(newValues);

        // Only push defaults up to the parent if it doesn't already have values.
        if (
          onAttributesChange &&
          (!attributes || Object.keys(attributes).length === 0) &&
          Object.keys(newValues).length > 0
        )
        {
          onAttributesChange(newValues);
        }
      } else
      {
        setAttributeDefinitions([]);
        setAttributeValues({});
        if (onAttributesChange && attributes && Object.keys(attributes).length > 0)
        {
          onAttributesChange({});
        }
      }
    };

    updateAttributes();
  }, [currentCategoryPath, fetchAttributes, attributes, isInitialized]);

  const handleAttributeValueChange = (id: string, value: string) => {
    const newValues = { ...attributeValues, [id]: value };
    setAttributeValues(newValues);
    if (onAttributesChange) onAttributesChange(newValues);
  };

  const inputStyle = {
    borderColor: isDark ? "#3a3a3c" : "#d7dee3",
    backgroundColor: isDark ? "#1c1c1e" : "#ffffff",
  };

  const textColor = isDark ? "#ffffff" : "#000000";
  const placeholderColor = "#9ca3af";
  const pickerStyle = {
    color: textColor,
    backgroundColor: "transparent", // use wrapper background, avoid inner border clipping
    borderWidth: 0,
    borderColor: "transparent",
    ...(Platform.OS === "web" && {
      height: 48,
      fontSize: 16,
      paddingHorizontal: 12,
    }),
  };

  return (
    <ThemedView style={styles.container}>
      {levels.map((level, index) => {
        const isFirstLevel = index === 0;
        const shouldShowAiSuggested = showAiSuggested && isFirstLevel;
        // Cap indentation at 3 levels (24px max) to prevent overflow
        const indent = Math.min(index * 12, 36);

        return (
          <View
            key={`${level.label}-${index}`}
            style={[
              styles.levelContainer,
              !isFirstLevel && { marginTop: 12, paddingLeft: indent },
            ]}
          >
            <View style={styles.labelContainer}>
              <ThemedText type="subtitle">{level.label}</ThemedText>
              {shouldShowAiSuggested && (
                <View style={styles.aiSuggestedBadge}>
                  <Sparkles size={12} color="#4b5563" strokeWidth={2} />
                  <ThemedText style={styles.aiSuggestedText}>
                    AI suggested
                  </ThemedText>
                </View>
              )}
            </View>

            <View style={[styles.inputWrapper, inputStyle]}>
              <Picker
                selectedValue={level.selectedPath}
                onValueChange={(value) => handleSelectionChange(index, value)}
                style={[pickerStyle, Platform.OS === "web" && styles.webPicker]}
                dropdownIconColor={textColor}
                itemStyle={{ color: textColor }}
              >
                {level.categories.map((category) => (
                  <Picker.Item
                    key={category.category_path}
                    label={category.category_name}
                    value={category.category_path}
                    color={textColor}
                  />
                ))}
              </Picker>
            </View>
          </View>
        );
      })}

      {attributeDefinitions.map((attr) => (
        <View
          key={attr.attribute_id}
          style={[styles.levelContainer, { marginTop: 12 }]}
        >
          <View style={styles.labelContainer}>
            <ThemedText type="subtitle">{attr.attribute_name}</ThemedText>
          </View>
          <View style={[styles.inputWrapper, inputStyle]}>
            {attr.values && attr.values.length > 0 ? (
              <Picker
                selectedValue={attributeValues[attr.attribute_id]}
                onValueChange={(itemValue) =>
                  handleAttributeValueChange(attr.attribute_id, itemValue)
                }
                style={[pickerStyle, Platform.OS === "web" && styles.webPicker]}
                dropdownIconColor={textColor}
                itemStyle={{ color: textColor }}
              >
                {attr.values.map((val) => (
                  <Picker.Item
                    key={val.value_id}
                    label={val.name}
                    value={val.value_id}
                    color={textColor}
                  />
                ))}
              </Picker>
            ) : (
              <TextInput
                style={[styles.textInput, { color: textColor }]}
                value={attributeValues[attr.attribute_id] || ""}
                onChangeText={(text) =>
                  handleAttributeValueChange(attr.attribute_id, text)
                }
                placeholder={`Enter ${attr.attribute_name}`}
                placeholderTextColor={placeholderColor}
              />
            )}
          </View>
        </View>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  levelContainer: {
    gap: 8,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  aiSuggestedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  aiSuggestedText: {
    fontSize: 12,
    color: "#4b5563",
    fontWeight: "500",
  },
  inputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d7dee3",
    overflow: "hidden",
    paddingVertical: Platform.OS === "web" ? 0 : 4,
    minHeight: Platform.OS === "web" ? 48 : undefined,
    paddingRight: Platform.OS === "web" ? 8 : 0,
  },
  textInput: {
    padding: 16,
    fontSize: 16,
    color: "#000",
    // @ts-ignore - web-specific property
    ...(Platform.OS === "web" && {
      outline: "none",
    }),
  },
  webPicker: {
    // @ts-ignore - web-specific properties
    cursor: "pointer",
    // @ts-ignore
    outline: "none",
  },
});
