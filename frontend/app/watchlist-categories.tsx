import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  Pressable,
  Modal,
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { useAuth } from "../lib/auth-context";
import { SUPABASE_URL } from "../lib/supabase";
import { useRouter } from "expo-router";

const TAXONOMY_CACHE_KEY = "taxonomy_cache";
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000;

type SubcategoryStructure = {
  name: string;
  subcategories?: string[];
};

type TaxonomyCategory = {
  category_path: string;
  category_name: string;
  attributes: string[];
};

type CategoryPathMapping = Map<string, string>;

type TaxonomyStructure = Record<string, SubcategoryStructure[]>;

type WatchlistEntry = {
  id: string;
  user_id: string;
  keyword: string | null;
  category_path: string | null;
  attributes: Record<string, any> | null;
  center: any;
  radius_km: number;
  matched_listing_ids: string[];
  created_at: string;
};

export default function WatchlistCategories() {
  const { auth } = useAuth();
  const router = useRouter();
  const [watching, setWatching] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );
  const [taxonomy, setTaxonomy] = useState<TaxonomyStructure>({});
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState<string>(
    "Loading categories..."
  );
  const [categoryPathMap, setCategoryPathMap] = useState<CategoryPathMapping>(
    new Map()
  );
  const [watchlistIdMap, setWatchlistIdMap] = useState<Map<string, string>>(
    new Map()
  );
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const saveWatchlistItem = async (
    categoryKey: string,
    keyword: string = ""
  ) => {
    if (!auth.accessToken) {
      console.error("No access token available");
      return;
    }

    const categoryPath = categoryPathMap.get(categoryKey);
    if (!categoryPath) {
      console.error(`No category path found for ${categoryKey}`);
      return;
    }

    const requestBody = {
      keyword: keyword || categoryKey,
      category_path: categoryPath,
      lat: 43.664604,
      lng: -79.398697,
      radius_km: 10,
      attributes: {},
    };

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/watchlist`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to save watchlist item:", errorText);
        return;
      }

      const result = await response.json();

      if (result.id) {
        setWatchlistIdMap((prev) => {
          const next = new Map(prev);
          next.set(categoryKey, result.id);
          return next;
        });
      }
    } catch (error) {
      console.error("Error saving watchlist item:", error);
    }
  };

  const deleteWatchlistItem = async (categoryKey: string) => {
    if (!auth.accessToken) {
      console.error("No access token available");
      return;
    }

    const watchlistId = watchlistIdMap.get(categoryKey);
    if (!watchlistId) {
      console.error(`No watchlist ID found for ${categoryKey}`);
      return;
    }

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/watchlist/${watchlistId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to delete watchlist item:", errorText);
        return;
      }

      setWatchlistIdMap((prev) => {
        const next = new Map(prev);
        next.delete(categoryKey);
        return next;
      });
    } catch (error) {
      console.error("Error deleting watchlist item:", error);
    }
  };

  useEffect(() => {
    const fetchTaxonomy = async () => {
      if (!auth.accessToken) {
        setIsLoading(false);
        return;
      }

      try {
        const cachedData = await AsyncStorage.getItem(TAXONOMY_CACHE_KEY);
        if (cachedData) {
          const {
            taxonomy: cachedTaxonomy,
            categoryPathMapping,
            timestamp,
          } = JSON.parse(cachedData);
          const isExpired = Date.now() - timestamp > CACHE_EXPIRY_MS;

          if (!isExpired && categoryPathMapping) {
            setTaxonomy(cachedTaxonomy);
            setCategories(Object.keys(cachedTaxonomy));
            const restoredMap = new Map(
              Object.entries(categoryPathMapping)
            ) as CategoryPathMapping;
            setCategoryPathMap(restoredMap);
          } else if (!categoryPathMapping) {
            await AsyncStorage.removeItem(TAXONOMY_CACHE_KEY);
          }
        }

        setLoadingProgress("Loading top-level categories...");
        const topLevelResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/taxonomy/categories`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );

        if (!topLevelResponse.ok) {
          console.error(
            "Failed to fetch top-level taxonomy:",
            topLevelResponse.status
          );
          setIsLoading(false);
          return;
        }

        const topLevelData: TaxonomyCategory[] = await topLevelResponse.json();
        const allCategories: TaxonomyCategory[] = [...topLevelData];

        const pathMapping = new Map<string, string>();
        topLevelData.forEach((item) => {
          pathMapping.set(item.category_name, item.category_path);
        });

        const transformAndUpdate = (categories: TaxonomyCategory[]) => {
          const transformedTaxonomy: TaxonomyStructure = {};
          const pathMap = new Map<string, TaxonomyCategory>();

          categories.forEach((item) => {
            pathMap.set(item.category_path, item);
          });

          categories.forEach((item) => {
            const parts = item.category_path.split(".");

            if (parts.length === 1) {
              if (!transformedTaxonomy[item.category_name]) {
                transformedTaxonomy[item.category_name] = [];
              }
            } else if (parts.length === 2) {
              const parentPath = parts[0];
              const parentData = pathMap.get(parentPath);
              const parentName = parentData?.category_name || parts[0];

              if (!transformedTaxonomy[parentName]) {
                transformedTaxonomy[parentName] = [];
              }
              transformedTaxonomy[parentName].push({
                name: item.category_name,
              });
            } else if (parts.length === 3) {
              const parentPath = parts.slice(0, 2).join(".");
              const grandparentPath = parts[0];
              const parentData = pathMap.get(parentPath);
              const grandparentData = pathMap.get(grandparentPath);

              const grandparentName =
                grandparentData?.category_name || parts[0];
              const parentName = parentData?.category_name || parts[1];

              if (!transformedTaxonomy[grandparentName]) {
                transformedTaxonomy[grandparentName] = [];
              }

              let subcat = transformedTaxonomy[grandparentName].find(
                (s) => s.name === parentName
              );

              if (!subcat) {
                subcat = { name: parentName, subcategories: [] };
                transformedTaxonomy[grandparentName].push(subcat);
              }

              if (!subcat.subcategories) {
                subcat.subcategories = [];
              }

              if (!subcat.subcategories.includes(item.category_name)) {
                subcat.subcategories.push(item.category_name);
              }
            }
          });

          return transformedTaxonomy;
        };

        const topLevelTaxonomy = transformAndUpdate(allCategories);
        setTaxonomy(topLevelTaxonomy);
        setCategories(Object.keys(topLevelTaxonomy));
        setIsLoading(false);

        setLoadingProgress("Loading subcategories...");
        const secondLevelPromises = topLevelData.map(async (topCategory) => {
          try {
            const response = await fetch(
              `${SUPABASE_URL}/functions/v1/taxonomy/categories?category_path=${encodeURIComponent(
                topCategory.category_path
              )}`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
              }
            );

            if (response.ok) {
              return await response.json();
            }
            return [];
          } catch (error) {
            console.error(
              `Error fetching second level for ${topCategory.category_path}:`,
              error
            );
            return [];
          }
        });

        const secondLevelResults = await Promise.all(secondLevelPromises);
        const secondLevelData = secondLevelResults.flat();
        allCategories.push(...secondLevelData);

        allCategories.forEach((item) => {
          const parts = item.category_path.split(".");
          if (parts.length === 1) {
            pathMapping.set(item.category_name, item.category_path);
          } else if (parts.length === 2) {
            const parentCat = allCategories.find(
              (c) => c.category_path === parts[0]
            );
            const parentName = parentCat?.category_name || parts[0];
            pathMapping.set(
              `${parentName}:${item.category_name}`,
              item.category_path
            );
          }
        });

        const secondLevelTaxonomy = transformAndUpdate(allCategories);
        setTaxonomy(secondLevelTaxonomy);
        setCategories(Object.keys(secondLevelTaxonomy));

        setLoadingProgress("Loading detailed categories...");
        const thirdLevelPromises = secondLevelData.map(
          async (secondCategory) => {
            try {
              const response = await fetch(
                `${SUPABASE_URL}/functions/v1/taxonomy/categories?category_path=${encodeURIComponent(
                  secondCategory.category_path
                )}`,
                {
                  headers: {
                    Authorization: `Bearer ${auth.accessToken}`,
                  },
                }
              );

              if (response.ok) {
                return await response.json();
              }
              return [];
            } catch (error) {
              console.error(
                `Error fetching third level for ${secondCategory.category_path}:`,
                error
              );
              return [];
            }
          }
        );

        const thirdLevelResults = await Promise.all(thirdLevelPromises);
        const thirdLevelData = thirdLevelResults.flat();
        allCategories.push(...thirdLevelData);

        thirdLevelData.forEach((item) => {
          const parts = item.category_path.split(".");
          if (parts.length === 3) {
            const grandparentCat = allCategories.find(
              (c) => c.category_path === parts[0]
            );
            const parentCat = allCategories.find(
              (c) => c.category_path === parts.slice(0, 2).join(".")
            );
            const grandparentName = grandparentCat?.category_name || parts[0];
            const parentName = parentCat?.category_name || parts[1];
            pathMapping.set(
              `${grandparentName}:${parentName}:${item.category_name}`,
              item.category_path
            );
          }
        });

        const finalTaxonomy = transformAndUpdate(allCategories);
        setTaxonomy(finalTaxonomy);
        setCategories(Object.keys(finalTaxonomy));
        setCategoryPathMap(pathMapping);

        await AsyncStorage.setItem(
          TAXONOMY_CACHE_KEY,
          JSON.stringify({
            taxonomy: finalTaxonomy,
            categoryPathMapping: Object.fromEntries(pathMapping),
            timestamp: Date.now(),
          })
        );
      } catch (error) {
        console.error("Error fetching taxonomy:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTaxonomy();
  }, [auth.accessToken]);

  useEffect(() => {
    const fetchUserWatchlist = async () => {
      if (!auth.accessToken || categoryPathMap.size === 0) return;

      try {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/watchlist`, {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Failed to fetch watchlist:", errorText);
          return;
        }

        const watchlistData: WatchlistEntry[] = await response.json();

        const watchedSet = new Set<string>();
        const idMap = new Map<string, string>();

        for (const item of watchlistData) {
          const categoryPath = item.category_path;

          for (const [key, path] of Array.from(categoryPathMap.entries())) {
            if (path === categoryPath) {
              watchedSet.add(key);
              idMap.set(key, item.id);
              break;
            }
          }
        }

        setWatching(watchedSet);
        setWatchlistIdMap(idMap);
      } catch (error) {
        console.error("Error fetching user watchlist:", error);
      }
    };

    fetchUserWatchlist();
  }, [auth.accessToken, categoryPathMap]);

  const toggleWatch = (name: string) => {
    const next = new Set(watching);
    const isAdding = !next.has(name);
    if (next.has(name)) {
      next.delete(name);
      deleteWatchlistItem(name);
    } else {
      next.add(name);
      saveWatchlistItem(name);
    }
    setWatching(next);
  };

  const selectSubcategory = (category: string, sub: string) => {
    const next = new Set(watching);
    for (const v of Array.from(next)) {
      if (v === category || v.startsWith(`${category}:`)) {
        next.delete(v);
        deleteWatchlistItem(v);
      }
    }
    const key = `${category}:${sub}`;
    next.add(key);
    saveWatchlistItem(key);
    setWatching(next);
  };

  const toggleSubcategory = (category: string, sub: string) => {
    const key = `${category}:${sub}`;
    const negativeKey = `!${key}`;
    const next = new Set(watching);

    if (next.has(category)) {
      const subItem = taxonomy[category]?.find((s) => s.name === sub);

      if (next.has(negativeKey)) {
        next.delete(negativeKey);
        if (subItem?.subcategories) {
          for (const subsub of subItem.subcategories) {
            next.delete(`!${category}:${sub}:${subsub}`);
          }
        }
      } else if (next.has(key)) {
        next.delete(key);
        deleteWatchlistItem(key);
        next.add(negativeKey);
        if (subItem?.subcategories) {
          for (const subsub of subItem.subcategories) {
            next.delete(`${category}:${sub}:${subsub}`);
            deleteWatchlistItem(`${category}:${sub}:${subsub}`);
            next.add(`!${category}:${sub}:${subsub}`);
          }
        }
      } else {
        next.add(negativeKey);
        if (subItem?.subcategories) {
          for (const subsub of subItem.subcategories) {
            next.add(`!${category}:${sub}:${subsub}`);
          }
        }
      }
    } else {
      next.delete(negativeKey);
      for (const v of Array.from(next)) {
        if (
          v.startsWith(`${category}:${sub}:`) ||
          v.startsWith(`!${category}:${sub}:`)
        ) {
          next.delete(v);
          if (!v.startsWith("!")) {
            deleteWatchlistItem(v);
          }
        }
      }

      if (next.has(key)) {
        next.delete(key);
        deleteWatchlistItem(key);
      } else {
        next.add(key);
        saveWatchlistItem(key);
      }
    }
    setWatching(next);
  };

  const toggleSubSubcategory = (
    category: string,
    sub: string,
    subsub: string
  ) => {
    const key = `${category}:${sub}:${subsub}`;
    const negativeKey = `!${key}`;
    const next = new Set(watching);

    const subKey = `${category}:${sub}`;

    if (next.has(category) || next.has(subKey)) {
      if (next.has(negativeKey)) {
        next.delete(negativeKey);
      } else if (next.has(key)) {
        next.delete(key);
        deleteWatchlistItem(key);
        next.add(negativeKey);
      } else {
        next.add(negativeKey);
      }
    } else {
      next.delete(negativeKey);
      if (next.has(key)) {
        next.delete(key);
        deleteWatchlistItem(key);
      } else {
        next.add(key);
        saveWatchlistItem(key);
      }
    }
    setWatching(next);
  };

  const selectAllCategory = (category: string) => {
    const next = new Set(watching);

    if (next.has(category)) {
      next.delete(category);
      deleteWatchlistItem(category);
      for (const v of Array.from(next)) {
        if (v.startsWith(`${category}:`) && !v.startsWith("!")) {
          next.delete(v);
          deleteWatchlistItem(v);
        }
      }
    } else {
      next.add(category);
      saveWatchlistItem(category);

      const subs = taxonomy[category] ?? [];
      for (const subItem of subs) {
        const subKey = `${category}:${subItem.name}`;
        next.add(subKey);
        saveWatchlistItem(subKey);

        if (subItem.subcategories && subItem.subcategories.length > 0) {
          for (const subsub of subItem.subcategories) {
            const subSubKey = `${category}:${subItem.name}:${subsub}`;
            next.add(subSubKey);
            saveWatchlistItem(subSubKey);
          }
        }
      }
    }
    setWatching(next);
  };

  const openCategory = (name: string) => {
    setSelectedCategory(name);
    setModalVisible(true);
  };

  const subcategories = selectedCategory
    ? taxonomy[selectedCategory] ?? []
    : [];

  const isCategoryWatched = (category: string) => {
    return (
      watching.has(category) ||
      Array.from(watching).some((w) => w.startsWith(`${category}:`))
    );
  };

  const toggleExpanded = (category: string) => {
    const next = new Set(expandedCategories);
    if (next.has(category)) {
      next.delete(category);
    } else {
      next.add(category);
    }
    setExpandedCategories(next);
  };

  const watchingCategories = Array.from(watching).filter(
    (w) => !w.includes(":") && !w.startsWith("!")
  );
  const watchingItems = Array.from(watching).filter(
    (w) => w.includes(":") && !w.startsWith("!")
  );
  const totalWatching = watchingCategories.length + watchingItems.length;

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container}>
        <Header
          title="Categories"
          subtitle={`Watching ${totalWatching} categories`}
          icon="back"
        />

        {isLoading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 40,
            }}
          >
            <ActivityIndicator size="large" color="#4CAF50" />
            <ThemedText
              style={{ marginTop: 16 }}
              type="default"
              lightColor="#808080"
              darkColor="#93a1a4"
            >
              {loadingProgress}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.grid}>
            {categories.map((cat) => {
              const isWatched = isCategoryWatched(cat);

              return (
                <Pressable
                  key={cat}
                  style={({ pressed }) => [
                    styles.tile,
                    isWatched && styles.tileSelected,
                    pressed && { opacity: 0.7 },
                  ]}
                  onPress={() => openCategory(cat)}
                >
                  <View
                    style={[
                      styles.tileIcon,
                      isWatched && styles.tileIconSelected,
                    ]}
                  >
                    <ThemedText style={{ fontSize: 18 }}>
                      {getEmojiForCategory(cat)}
                    </ThemedText>
                  </View>
                  <View style={styles.tileContent}>
                    <View style={styles.tileHeader}>
                      <ThemedText type="defaultSemiBold">{cat}</ThemedText>
                      {isWatched && (
                        <View style={styles.checkmark}>
                          <ThemedText style={styles.checkmarkText}>
                            ✓
                          </ThemedText>
                        </View>
                      )}
                    </View>
                    <ThemedText
                      type="default"
                      lightColor="#808080"
                      darkColor="#93a1a4"
                      style={styles.tileSubtitle}
                      numberOfLines={2}
                    >
                      {getSubtitleForCategory(cat, taxonomy)}
                    </ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        />
        <ThemedView
          style={styles.modalContainer}
          lightColor="#f5f5f5"
          darkColor="#1c1c1e"
        >
          <ThemedView
            style={styles.modalHandle}
            lightColor="#e6e6e6"
            darkColor="#48484a"
          />
          <ThemedView
            style={styles.modalHeader}
            lightColor="#f5f5f5"
            darkColor="#1c1c1e"
          >
            <Pressable
              onPress={() => setModalVisible(false)}
              style={styles.backButton}
            >
              <ThemedText style={styles.backButtonText}>←</ThemedText>
            </Pressable>
            <View style={{ flex: 1 }}>
              <ThemedText type="title">Customize {selectedCategory}</ThemedText>
              <ThemedText
                type="default"
                lightColor="#808080"
                darkColor="#93a1a4"
                style={{ marginTop: 2 }}
              >
                Select specific types to watch
              </ThemedText>
            </View>
          </ThemedView>

          <ScrollView style={styles.modalContent}>
            <Pressable
              onPress={() => selectAllCategory(selectedCategory!)}
              style={({ pressed }) => [
                styles.allCategoryOption,
                {
                  borderColor: watching.has(selectedCategory!)
                    ? "#4CAF50"
                    : isDark
                    ? "#48484a"
                    : "#e9e9e9",
                },
                watching.has(selectedCategory!) && styles.allCategorySelected,
                pressed && { opacity: 0.8 },
              ]}
            >
              <View
                style={[
                  styles.allCategoryIcon,
                  {
                    backgroundColor: watching.has(selectedCategory!)
                      ? "rgba(76, 175, 80, 0.1)"
                      : isDark
                      ? "rgba(255,255,255,0.08)"
                      : "rgba(0,0,0,0.04)",
                  },
                ]}
              >
                <ThemedText style={{ fontSize: 22 }}>
                  {getEmojiForCategory(selectedCategory!)}
                </ThemedText>
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">
                  All {selectedCategory}
                </ThemedText>
                <ThemedText
                  type="default"
                  lightColor="#808080"
                  darkColor="#93a1a4"
                  style={{ fontSize: 13, marginTop: 2 }}
                >
                  Watch entire category
                </ThemedText>
              </View>
              {watching.has(selectedCategory!) && (
                <View style={styles.selectedCheckmark}>
                  <ThemedText style={styles.checkmarkText}>✓</ThemedText>
                </View>
              )}
            </Pressable>

            <View style={styles.divider}>
              <View
                style={[
                  styles.dividerLine,
                  { backgroundColor: isDark ? "#48484a" : "#e0e0e0" },
                ]}
              />
              <ThemedText
                type="default"
                lightColor="#808080"
                darkColor="#93a1a4"
                style={styles.dividerText}
              >
                Or select specific types
              </ThemedText>
              <View
                style={[
                  styles.dividerLine,
                  { backgroundColor: isDark ? "#48484a" : "#e0e0e0" },
                ]}
              />
            </View>

            {subcategories.map((subItem) => {
              const subName = subItem.name;
              const key = `${selectedCategory}:${subName}`;
              const negativeKey = `!${key}`;
              const isExplicitlySelected = watching.has(key);
              const isExplicitlyDeselected = watching.has(negativeKey);
              const categorySelected = watching.has(selectedCategory!);
              const isSelected =
                isExplicitlySelected ||
                (categorySelected && !isExplicitlyDeselected);
              const hasSubSubcategories =
                subItem.subcategories && subItem.subcategories.length > 0;
              const isExpanded = expandedCategories.has(subName);

              const subSubSelected = subItem.subcategories
                ? subItem.subcategories.filter((subsub) =>
                    watching.has(`${selectedCategory}:${subName}:${subsub}`)
                  )
                : [];
              const hasAnySubSubSelected = subSubSelected.length > 0;

              return (
                <View key={subName} style={styles.subcategoryContainer}>
                  <Pressable
                    onPress={() => {
                      toggleSubcategory(selectedCategory!, subName);
                    }}
                    style={({ pressed }) => [
                      styles.subcategoryOption,
                      {
                        borderBottomColor: isDark ? "#48484a" : "#f0f0f0",
                      },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    {hasSubSubcategories && (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          toggleExpanded(subName);
                        }}
                        style={styles.expandButton}
                      >
                        <ThemedText style={styles.expandIcon}>
                          {isExpanded ? "⌄" : "›"}
                        </ThemedText>
                      </Pressable>
                    )}
                    {!hasSubSubcategories && (
                      <View style={styles.expandButton} />
                    )}
                    <View style={{ flex: 1 }}>
                      <ThemedText type="defaultSemiBold">{subName}</ThemedText>
                    </View>
                    <View style={styles.subcategoryCount}>
                      <ThemedText
                        type="default"
                        lightColor="#808080"
                        darkColor="#93a1a4"
                      >
                        {hasSubSubcategories
                          ? `(${subItem.subcategories!.length})`
                          : ""}
                      </ThemedText>
                    </View>
                    {(isSelected || hasAnySubSubSelected) && (
                      <View style={styles.selectedCheckmark}>
                        <ThemedText style={styles.checkmarkText}>✓</ThemedText>
                      </View>
                    )}
                  </Pressable>
                  {isExpanded && hasSubSubcategories && (
                    <View style={styles.expandedSubcategories}>
                      {subItem.subcategories!.map((subsub) => {
                        const subSubKey = `${selectedCategory}:${subName}:${subsub}`;
                        const negativeKey = `!${subSubKey}`;
                        const isExplicitlySelected = watching.has(subSubKey);
                        const isExplicitlyDeselected =
                          watching.has(negativeKey);
                        const isSubSubSelected =
                          isExplicitlySelected ||
                          (isSelected && !isExplicitlyDeselected);

                        return (
                          <Pressable
                            key={subsub}
                            onPress={() =>
                              toggleSubSubcategory(
                                selectedCategory!,
                                subName,
                                subsub
                              )
                            }
                            style={({ pressed }) => [
                              styles.subSubcategoryOption,
                              {
                                borderBottomColor: isDark
                                  ? "#48484a"
                                  : "#f5f5f5",
                              },
                              pressed && { opacity: 0.8 },
                            ]}
                          >
                            <View style={{ flex: 1 }}>
                              <ThemedText type="default">{subsub}</ThemedText>
                            </View>
                            {isSubSubSelected && (
                              <View style={styles.selectedCheckmark}>
                                <ThemedText style={styles.checkmarkText}>
                                  ✓
                                </ThemedText>
                              </View>
                            )}
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          <ThemedView
            style={[
              styles.modalFooter,
              {
                borderTopColor: isDark ? "#48484a" : "#f0f0f0",
              },
            ]}
            lightColor="#f5f5f5"
            darkColor="#1c1c1e"
          >
            <Pressable
              style={styles.doneButton}
              onPress={() => setModalVisible(false)}
            >
              <ThemedText style={styles.doneButtonText}>Done</ThemedText>
            </Pressable>
          </ThemedView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

function getEmojiForCategory(cat: string | null) {
  if (!cat) return "📦";

  const categoryLower = cat.toLowerCase();

  if (categoryLower.includes("animal")) return "🐾";
  if (categoryLower.includes("apparel")) return "👕";
  if (categoryLower.includes("arts")) return "🎨";
  if (categoryLower.includes("baby")) return "👶";
  if (categoryLower.includes("business")) return "🏭";
  if (categoryLower.includes("camera")) return "📷";
  if (categoryLower.includes("electronics")) return "💻";
  if (categoryLower.includes("food")) return "🍕";
  if (categoryLower.includes("furniture")) return "🪑";
  if (categoryLower.includes("gift")) return "🎁";
  if (categoryLower.includes("hardware")) return "🔧";
  if (categoryLower.includes("health")) return "💄";
  if (categoryLower.includes("home")) return "🏠";
  if (categoryLower.includes("luggage")) return "🎒";
  if (categoryLower.includes("mature")) return "🔞";
  if (categoryLower.includes("media")) return "📀";
  if (categoryLower.includes("office")) return "📝";
  if (categoryLower.includes("religious")) return "⛪";
  if (categoryLower.includes("services")) return "🛎️";
  if (categoryLower.includes("software")) return "💾";
  if (categoryLower.includes("sporting")) return "⚽";
  if (categoryLower.includes("toys")) return "🎮";
  if (categoryLower.includes("vehicles")) return "🚗";

  return "📦";
}

function getSubtitleForCategory(cat: string, taxonomy: TaxonomyStructure) {
  const subcategories = taxonomy[cat] || [];
  if (subcategories.length === 0) {
    return "Browse items in this category";
  }
  const names = subcategories.slice(0, 2).map((sub) => sub.name);
  return names.join(", ") + "...";
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: "column",
    gap: 8,
  },
  tile: {
    width: "100%",
    minHeight: 85,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#e9e9e9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tileSelected: {
    borderColor: "#4CAF50",
    backgroundColor: "rgba(76, 175, 80, 0.05)",
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "rgba(0,0,0,0.04)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginBottom: 0,
  },
  tileIconSelected: {
    backgroundColor: "rgba(76, 175, 80, 0.1)",
  },
  tileContent: {
    flex: 1,
    justifyContent: "center",
  },
  tileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 1,
  },
  tileSubtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  checkmark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "85%",
    overflow: "hidden",
  },
  modalHandle: {
    width: 48,
    height: 6,
    borderRadius: 6,
    alignSelf: "center",
    marginTop: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },
  backButton: {
    padding: 4,
    marginTop: 4,
  },
  backButtonText: {
    fontSize: 24,
    color: "#4CAF50",
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  allCategoryOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 12,
    gap: 12,
  },
  allCategorySelected: {
    backgroundColor: "rgba(76, 175, 80, 0.05)",
  },
  allCategoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedCheckmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    textAlign: "center",
    fontSize: 13,
  },
  subcategoryContainer: {
    marginBottom: 0,
  },
  subcategoryOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    gap: 12,
  },
  expandButton: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  expandIcon: {
    fontSize: 18,
    color: "#808080",
  },
  subcategoryCount: {
    marginRight: 8,
  },
  expandedSubcategories: {
    backgroundColor: "rgba(0,0,0,0.02)",
    paddingVertical: 4,
    marginTop: 4,
    marginBottom: 4,
    borderRadius: 8,
  },
  subSubcategoryOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 0,
    gap: 12,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
  },
  doneButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  doneButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});

