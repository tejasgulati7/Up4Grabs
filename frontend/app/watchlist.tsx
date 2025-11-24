import React, { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { useAuth } from "../lib/auth-context";
import { SUPABASE_URL } from "../lib/supabase";
import { useLocation } from "./hooks/use-location";
import { Card } from "./components/home/card";
import { useRouter, useFocusEffect } from "expo-router";
import { getDistance, getTimeAgo } from "./utils/location";

const TAXONOMY_CACHE_KEY = "taxonomy_cache";

type CategoryPathMapping = Map<string, string>;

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
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [watchlistEntries, setWatchlistEntries] = useState<WatchlistEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState<string>(
    "Loading watchlist..."
  );
  const [categoryPathMap, setCategoryPathMap] = useState<CategoryPathMapping>(
    new Map()
  );
  const { location } = useLocation();
  const router = useRouter();

  const userLocation = location
    ? { latitude: location.latitude, longitude: location.longitude }
    : null;

  const fetchWatchlistData = useCallback(async () => {
    if (!auth.accessToken) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      // Load cached category path mapping
      const cachedData = await AsyncStorage.getItem(TAXONOMY_CACHE_KEY);
      if (cachedData) {
        const { categoryPathMapping } = JSON.parse(cachedData);
        if (categoryPathMapping) {
          const restoredMap = new Map(
            Object.entries(categoryPathMapping)
          ) as CategoryPathMapping;
          setCategoryPathMap(restoredMap);
        }
      }

      // Fetch watchlist entries (categories being watched)
      setLoadingProgress("Loading watched categories...");
      const entriesResponse = await fetch(
        `${SUPABASE_URL}/functions/v1/watchlist`,
        {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        }
      );

      if (entriesResponse.ok) {
        const entries = await entriesResponse.json();
        setWatchlistEntries(entries);
      } else {
        const errorText = await entriesResponse.text();
        console.error("Failed to fetch watchlist entries:", errorText);
      }

      // Fetch watchlist items (listings that match the watchlist)
      setLoadingProgress("Loading watchlist items...");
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
        setWatchlistItems(items);
      } else {
        const errorText = await itemsResponse.text();
        console.error("Failed to fetch watchlist items:", errorText);
      }
    } catch (error) {
      console.error("Error fetching watchlist data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken]);

  useEffect(() => {
    fetchWatchlistData();
  }, [fetchWatchlistData]);

  // Refresh watchlist data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchWatchlistData();
    }, [fetchWatchlistData])
  );

  // Get all watched categories from watchlistEntries
  const watchedCategories = Array.from(
    new Set(
      watchlistEntries
        .map((entry) => {
          if (!entry.category_path) return null;
          const parts = entry.category_path.split(".");
          const topLevelPath = parts[0];
          const category = Array.from(categoryPathMap.entries()).find(
            ([key, path]) => path === topLevelPath
          );
          return category ? category[0] : topLevelPath;
        })
        .filter((cat): cat is string => cat !== null)
    )
  ).sort((a, b) => {
    // Count items for each category
    const aItemCount = watchlistItems.filter((item) => {
      const parts = item.categoryPath.split(".");
      const topLevelPath = parts[0];
      const category = Array.from(categoryPathMap.entries()).find(
        ([key, path]) => path === topLevelPath
      );
      const matchName = category ? category[0] : topLevelPath;
      return matchName === a;
    }).length;

    const bItemCount = watchlistItems.filter((item) => {
      const parts = item.categoryPath.split(".");
      const topLevelPath = parts[0];
      const category = Array.from(categoryPathMap.entries()).find(
        ([key, path]) => path === topLevelPath
      );
      const matchName = category ? category[0] : topLevelPath;
      return matchName === b;
    }).length;

    // Categories with items come first (descending order by item count)
    if (aItemCount > 0 && bItemCount === 0) return -1;
    if (aItemCount === 0 && bItemCount > 0) return 1;
    if (aItemCount > 0 && bItemCount > 0) return bItemCount - aItemCount;
    
    // Both have no items, sort alphabetically
    return a.localeCompare(b);
  });

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container}>
        <Header
          title="Watchlist"
          subtitle={`${watchlistItems.length} items`}
          icon="categories"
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
            <ActivityIndicator size="large" color="#3b82f6" />
            <ThemedText
              style={{ marginTop: 16 }}
              type="default"
              lightColor="#808080"
              darkColor="#93a1a4"
            >
              {loadingProgress}
            </ThemedText>
          </View>
        ) : watchedCategories.length > 0 ? (
          <View style={styles.watchingSection}>
            {watchedCategories.map((categoryName) => {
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
                  {categoryItems.length > 0 ? (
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
                  ) : (
                    <View style={styles.emptyCategory}>
                      <ThemedText
                        type="default"
                        lightColor="#808080"
                        darkColor="#93a1a4"
                      >
                        No items posted in this category yet
                      </ThemedText>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <ThemedText type="title" style={{ textAlign: "center", marginBottom: 8 }}>
              No categories watched
            </ThemedText>
            <ThemedText
              type="default"
              lightColor="#808080"
              darkColor="#93a1a4"
              style={{ textAlign: "center" }}
            >
              Add categories to watch and items will appear here
            </ThemedText>
            <Pressable
              style={styles.categoriesButton}
              onPress={() => router.push("/watchlist-categories" as any)}
            >
              <ThemedText style={styles.categoriesButtonText}>
                Browse Categories
              </ThemedText>
            </Pressable>
          </View>
        )}
      </ScrollView>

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

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  watchingSection: {
    gap: 8,
  },
  categoryGroup: {
    marginBottom: 16,
  },
  categoryGroupTitle: {
    marginBottom: 8,
    fontSize: 18,
  },
  itemsScroll: {
    marginTop: 8,
  },
  itemCard: {
    marginRight: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyCategory: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  categoriesButton: {
    backgroundColor: "#3b82f6",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 20,
  },
  categoriesButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
