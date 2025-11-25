import React, { useCallback, useState, useEffect } from "react";
import { StyleSheet, View } from "react-native";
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

type Props = {
  value?: string;
  onChange?: (categoryPath: string) => void;
  showAiSuggested?: boolean;
};

export default function CascadingCategoryDropdown({
  value,
  onChange,
  showAiSuggested = false,
}: Props) {
  const { auth } = useAuth();
  const [levels, setLevels] = useState<CategoryLevel[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  const fetchCategories = useCallback(
    async (categoryPath?: string) => {
      try {
        const url = categoryPath
          ? `https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/categories?category_path=${categoryPath}`
          : "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/categories";

        const res = await fetch(url, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Get categories failed: ${res.status} ${text}`);
        }

        const data = await res.json();
        return data;
      } catch (error) {
        console.error("Get categories", error);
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
      for (let i = 1; i < pathParts.length; i++) {
        const parentPath = pathParts.slice(0, i).join(".");
        const subCategories = await fetchCategories(parentPath);

        if (subCategories.length > 0) {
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
      if (lastCategories.length > 0) {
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
    if (topCategories.length > 0) {
      setLevels([
        {
          categories: topCategories,
          selectedPath: topCategories[0].category_path,
          label: "Category",
        },
      ]);
      if (onChange) {
        onChange(topCategories[0].category_path);
      }
    }
    setIsInitialized(true);
  }, [fetchCategories, onChange]);

  useEffect(() => {
    if (!isInitialized) {
      if (value) {
        initializeFromValue(value);
      } else {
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
    if (subCategories.length > 0) {
      newLevels.push({
        categories: subCategories,
        selectedPath: subCategories[0].category_path,
        label: getLabelForLevel(levelIndex + 1, selectedPath),
      });

      // Update state and callback with the first subcategory
      setLevels(newLevels);
      if (onChange) {
        onChange(subCategories[0].category_path);
      }
    } else {
      // No more subcategories, this is the final selection
      setLevels(newLevels);
      if (onChange) {
        onChange(selectedPath);
      }
    }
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
                  <Sparkles size={12} color="#9333ea" strokeWidth={2} />
                  <ThemedText style={styles.aiSuggestedText}>
                    AI suggested
                  </ThemedText>
                </View>
              )}
            </View>

            <View style={styles.inputWrapper}>
              <Picker
                selectedValue={level.selectedPath}
                onValueChange={(value) => handleSelectionChange(index, value)}
              >
                {level.categories.map((category) => (
                  <Picker.Item
                    key={category.category_path}
                    label={category.category_name}
                    value={category.category_path}
                  />
                ))}
              </Picker>
            </View>
          </View>
        );
      })}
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
    color: "#9333ea",
    fontWeight: "500",
  },
  inputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d7dee3",
    overflow: "hidden",
  },
});
