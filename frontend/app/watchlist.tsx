import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  Pressable,
  Modal,
  Image,
  useColorScheme,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import ThemedButton from "./components/themed-button";
import { useAuth } from "../lib/auth-context";
import { SUPABASE_URL } from "../lib/supabase";
import { useLocation } from "./hooks/use-location";
import { Card } from "./components/home/card";
import { useRouter } from "expo-router";
import { getDistance, getTimeAgo } from "./utils/location";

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

type WatchlistItem = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  condition: string;
  photoUrls: string[];
  expiresAt: string | null;
  attributes: Record<string, any>;
  categoryPath: string;
  publicCenter: string;
  preciseLocation: string | null;
};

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

export default function Watchlist() {
  const { auth } = useAuth();
  const { width } = useWindowDimensions();
  const [watching, setWatching] = useState<Set<string>>(new Set());
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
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
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [categoryPathMap, setCategoryPathMap] = useState<CategoryPathMapping>(
    new Map()
  );
  const [watchlistIdMap, setWatchlistIdMap] = useState<Map<string, string>>(
    new Map()
  );
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { location } = useLocation();
  const router = useRouter();

  const userLocation = location
    ? { latitude: location.latitude, longitude: location.longitude }
    : null;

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
      console.log(
        "Available category keys:",
        Array.from(categoryPathMap.keys())
      );
      console.log("Total mappings:", categoryPathMap.size);
      return;
    }

    const lat = location?.latitude ?? 43.664604;
    const lng = location?.longitude ?? -79.398697;

    const requestBody = {
      keyword: keyword || categoryKey,
      category_path: categoryPath,
      lat,
      lng,
      radius_km: 10,
      attributes: {},
    };

    console.log("Sending watchlist POST request:", {
      url: `${SUPABASE_URL}/functions/v1/watchlist`,
      body: requestBody,
    });

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/watchlist`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log("Watchlist POST response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to save watchlist item:", {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        return;
      }

      const result = await response.json();
      console.log("Watchlist item saved successfully:", result);

      if (result.id) {
        setWatchlistIdMap((prev) => {
          const next = new Map(prev);
          next.set(categoryKey, result.id);
          return next;
        });
        await refreshWatchlistItems();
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

    console.log("Sending watchlist DELETE request:", {
      url: `${SUPABASE_URL}/functions/v1/watchlist/${watchlistId}`,
    });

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

      console.log("Watchlist DELETE response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to delete watchlist item:", {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        return;
      }

      console.log("Watchlist item deleted successfully:", watchlistId);

      setWatchlistIdMap((prev) => {
        const next = new Map(prev);
        next.delete(categoryKey);
        return next;
      });

      await refreshWatchlistItems();
    } catch (error) {
      console.error("Error deleting watchlist item:", error);
    }
  };

  const refreshWatchlistItems = async () => {
    if (!auth.accessToken) return;

    try {
      const itemsResponse = await fetch(
        `${SUPABASE_URL}/functions/v1/watchlist/items`,
        {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        }
      );

      if (itemsResponse.ok) {
        const items = await itemsResponse.json();
        console.log("Refreshed watchlist items:", items);
        setWatchlistItems(items);
      } else {
        const errorText = await itemsResponse.text();
        console.error("Failed to refresh watchlist items:", {
          status: itemsResponse.status,
          statusText: itemsResponse.statusText,
          error: errorText,
        });
      }
    } catch (error) {
      console.error("Error refreshing watchlist items:", error);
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
            console.log(
              "Loaded category path mapping from cache:",
              restoredMap.size,
              "entries"
            );
          } else if (!categoryPathMapping) {
            console.log(
              "Cache exists but missing categoryPathMapping, will refetch"
            );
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

        console.log(
          "Built category path mapping with",
          pathMapping.size,
          "entries"
        );
        console.log(
          "Sample mappings:",
          Array.from(pathMapping.entries()).slice(0, 5)
        );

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
        setLoadingProgress("Loading your watchlist...");
        const response = await fetch(`${SUPABASE_URL}/functions/v1/watchlist`, {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        });

        console.log("Watchlist GET response status:", response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Failed to fetch watchlist:", {
            status: response.status,
            statusText: response.statusText,
            error: errorText,
          });
          return;
        }

        const watchlistData: WatchlistEntry[] = await response.json();
        console.log("Fetched watchlist data:", watchlistData);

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

        console.log("Loaded watched categories:", Array.from(watchedSet));
        console.log("Loaded watchlist ID map:", Array.from(idMap.entries()));
        setWatching(watchedSet);
        setWatchlistIdMap(idMap);

        const itemsResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/watchlist/items`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );

        console.log(
          "Watchlist items GET response status:",
          itemsResponse.status
        );

        if (itemsResponse.ok) {
          const items = await itemsResponse.json();
          console.log("Fetched watchlist items:", items);
          setWatchlistItems(items);
        } else {
          const errorText = await itemsResponse.text();
          console.error("Failed to fetch watchlist items:", {
            status: itemsResponse.status,
            statusText: itemsResponse.statusText,
            error: errorText,
          });
        }
      } catch (error) {
        console.error("Error fetching user watchlist:", error);
      } finally {
        setIsLoading(false);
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

  const ensureAddCategory = (name: string) => {
    const next = new Set(watching);
    for (const v of Array.from(next)) {
      if (v === name || v.startsWith(`${name}:`)) {
        next.delete(v);
        deleteWatchlistItem(v);
      }
    }
    next.add(name);
    saveWatchlistItem(name);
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

  const getWatchedSubcategories = (category: string) => {
    const items = Array.from(watching)
      .filter((w) => w.startsWith(`${category}:`))
      .map((w) => {
        const parts = w.split(":");
        if (parts.length === 2) {
          return parts[1];
        } else if (parts.length === 3) {
          return parts[2];
        }
        return parts[1];
      });
    return Array.from(new Set(items));
  };

  const getDisplayedWatchedItems = (category: string) => {
    const allItems: string[] = [];

    const directSubs = Array.from(watching)
      .filter((w) => {
        const parts = w.split(":");
        return (
          parts.length === 2 && parts[0] === category && !w.startsWith("!")
        );
      })
      .map((w) => w.split(":")[1]);

    allItems.push(...directSubs);

    const thirdLevelItems = Array.from(watching)
      .filter((w) => {
        if (w.startsWith("!")) return false;
        const parts = w.split(":");
        if (parts.length === 3 && parts[0] === category) {
          return !directSubs.includes(parts[1]);
        }
        return false;
      })
      .map((w) => w.split(":")[2]);

    allItems.push(...thirdLevelItems);

    return Array.from(new Set(allItems));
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

  const displayedCategories = showAllCategories
    ? categories
    : categories.slice(0, 6);

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container}>
        <Header
          title="Watchlist"
          subtitle={`Watching ${totalWatching} categories`}
          icon={undefined}
        />

        <View style={styles.headerRow}>
          <ThemedText type="title">Categories to Watch</ThemedText>
        </View>

        {isLoading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 40,
            }}
          >
            <ActivityIndicator size="large" color="#FA2B36" />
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
          <>
            <View style={styles.grid}>
              {displayedCategories.map((cat) => {
                const isWatched = isCategoryWatched(cat);
                const watchedItems = getDisplayedWatchedItems(cat);
                const isAllCategory = watching.has(cat);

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

            {categories.length > 6 && (
              <Pressable
                style={({ pressed }) => [
                  styles.showMoreButton,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => setShowAllCategories(!showAllCategories)}
              >
                <ThemedText style={styles.showMoreButtonText}>
                  {showAllCategories
                    ? "Show Less"
                    : `Show All Categories (${categories.length})`}
                </ThemedText>
              </Pressable>
            )}

            {/* Watching Section */}
            {totalWatching > 0 && (
              <View style={styles.watchingSection}>
                <View style={styles.watchingSectionHeader}>
                  <ThemedText
                    type="default"
                    lightColor="#808080"
                    darkColor="#93a1a4"
                  >
                    Watching ({watchlistItems.length} items):
                  </ThemedText>
                </View>
                {watchlistItems.length > 0 && (
                  <>
                    {Array.from(
                      new Set(
                        watchlistItems.map((item) => {
                          const parts = item.categoryPath.split(".");
                          const topLevelPath = parts[0];
                          const category = Array.from(
                            categoryPathMap.entries()
                          ).find(([key, path]) => path === topLevelPath);
                          return category ? category[0] : topLevelPath;
                        })
                      )
                    ).map((categoryName) => {
                      const categoryItems = watchlistItems.filter((item) => {
                        const parts = item.categoryPath.split(".");
                        const topLevelPath = parts[0];
                        const category = Array.from(
                          categoryPathMap.entries()
                        ).find(([key, path]) => path === topLevelPath);
                        const matchName = category ? category[0] : topLevelPath;
                        return matchName === categoryName;
                      });

                      const categoryEmoji = getEmojiForCategory(categoryName);

                      return (
                        <View key={categoryName} style={styles.categoryGroup}>
                          <ThemedText
                            type="defaultSemiBold"
                            style={styles.categoryGroupTitle}
                          >
                            {categoryEmoji} {categoryName}
                          </ThemedText>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.itemsScroll}
                          >
                            {categoryItems.map((item) => {
                              const imageSource =
                                item.photoUrls && item.photoUrls.length > 0
                                  ? { uri: item.photoUrls[0] }
                                  : undefined;
                              const cardWidth = Math.min(160, width * 0.4);

                              return (
                                <Card
                                  key={item.id}
                                  image={imageSource}
                                  title={item.title}
                                  distance={getDistance(
                                    item.publicCenter,
                                    userLocation
                                  )}
                                  timeAgo={getTimeAgo(item.createdAt)}
                                  onPress={() => {
                                    router.push({
                                      pathname: `/listing/${item.id}` as any,
                                      params: {
                                        listingData: JSON.stringify(item),
                                      },
                                    });
                                  }}
                                  style={{ ...styles.itemCard, width: cardWidth }}
                                />
                              );
                            })}
                          </ScrollView>
                        </View>
                      );
                    })}
                  </>
                )}
              </View>
            )}
          </>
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
                    ? "#FA2B36"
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
                      ? "rgba(250, 43, 54, 0.1)"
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counterBadge: {
    flexDirection: "row",
    alignItems: "center",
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
    borderColor: "#FA2B36",
    backgroundColor: "rgba(250, 43, 54, 0.05)",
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
    backgroundColor: "rgba(250, 43, 54, 0.1)",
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
  tileTextWrap: {
    flex: 1,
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
    backgroundColor: "#FA2B36",
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 2,
    gap: 3,
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#FFE5E7",
    borderWidth: 1,
    borderColor: "#FA2B36",
  },
  tagText: {
    fontSize: 10,
    color: "#FA2B36",
    fontWeight: "600",
  },
  tagTextInline: {
    fontSize: 10,
    fontWeight: "400",
    marginRight: 3,
    lineHeight: 13,
  },
  watchingSection: {
    marginTop: 20,
    gap: 8,
  },
  watchingSectionHeader: {
    marginBottom: 8,
  },
  categoryGroup: {
    marginBottom: 8,
  },
  categoryGroupTitle: {
    marginBottom: 4,
    fontSize: 16,
  },
  watchingCategory: {
    backgroundColor: "rgba(0,0,0,0.02)",
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  watchingCategoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteIcon: {
    padding: 4,
  },
  deleteText: {
    fontSize: 18,
  },
  thumbnailScroll: {
    marginTop: 8,
  },
  itemsScroll: {
    marginTop: 8,
  },
  itemCard: {
    marginRight: 12,
  },
  thumbnail: {
    width: 140,
    height: 100,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
    justifyContent: "flex-end",
    overflow: "hidden",
    position: "relative",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    left: 0,
  },
  thumbnailOverlay: {
    flex: 1,
    justifyContent: "space-between",
    padding: 8,
  },
  thumbnailBadge: {
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  thumbnailBadgeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "600",
  },
  thumbnailInfo: {
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  thumbnailTitle: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  thumbnailPrice: {
    color: "#FA2B36",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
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
    color: "#FA2B36",
  },
  modalHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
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
    backgroundColor: "rgba(250, 43, 54, 0.05)",
  },
  allCategoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  allCategoryIconSelected: {
    backgroundColor: "rgba(250, 43, 54, 0.1)",
  },
  selectedCheckmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FA2B36",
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
  expandedContent: {
    paddingLeft: 48,
    paddingTop: 4,
    paddingBottom: 8,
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
    backgroundColor: "#FA2B36",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  doneButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  subRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subTextWrap: {
    flex: 1,
    marginRight: 12,
  },
  chipsWrap: {
    padding: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e6e6e6",
    backgroundColor: "transparent",
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: "#FA2B36",
    borderColor: "#FA2B36",
  },
  chipText: {
    color: undefined,
  },
  chipTextSelected: {
    color: "#ffffff",
  },
  showMoreButton: {
    backgroundColor: "#FA2B36",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 4,
  },
  showMoreButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});
