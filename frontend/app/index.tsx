import { Card } from "./components/home/card";
import { HorizontalCard } from "./components/home/horizontal-card";
import { ThemedText } from "./components/themed-text";
import { ScrollView, View, RefreshControl, useColorScheme, StyleSheet, Platform } from "react-native";
import { ThemedView } from "./components/themed-view";
import { SearchBar } from "./components/home/search-bar";
import { FilterChipRow } from "./components/home/filter-chip-row";
import { useSearchListings } from "./hooks/use-search-listings";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase, SUPABASE_URL } from "../lib/supabase";
import { Ionicons } from "@expo/vector-icons";

import Header from "./components/header";
import { useAuth } from "../lib/auth-context";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { getDistance, getTimeAgo } from "./utils/location";
import { useNotifications } from "./hooks/use-notifications";

interface BaseListing {
  id: string | number;
  title: string;
  description?: string;
  photoUrls: string[];
  createdAt: string;
  categoryPath: string;
  publicCenter: string;
}

type Listing = BaseListing & {
  ownerId: string;
  status: string;
  condition: string;
  expiresAt: string | null;
  attributes: Record<string, string>;
  preciseLocation: string | null;
};

type Owner = {
  id: string;
  displayName: string;
  photoUrl: string | null;
  ratingAvg: number;
  ratingCount: number;
  city: string | null;
  role: string;
  createdAt: string;
  publicCenter: string;
};

const CATEGORIES = [
  { id: "aa", title: "Apparel & Accessories", icon: "👕" },
  { id: "el", title: "Electronics", icon: "📱" },
  { id: "fr", title: "Furniture", icon: "🪑" },
  { id: "hg", title: "Home & Garden", icon: "🏡" },
  { id: "sg", title: "Sporting Goods", icon: "⚽" },
  { id: "tg", title: "Toys & Games", icon: "🎮" },
  { id: "bt", title: "Baby & Toddler", icon: "👶" },
  { id: "ap", title: "Animals & Pet Supplies", icon: "🐾" },
  { id: "hb", title: "Health & Beauty", icon: "💄" },
  { id: "co", title: "Cameras & Optics", icon: "📷" },
  { id: "me", title: "Media", icon: "📚" },
  { id: "ae", title: "Arts & Entertainment", icon: "🎨" },
  { id: "bi", title: "Business & Industrial", icon: "🏭" },
  { id: "ha", title: "Hardware", icon: "🔧" },
  { id: "os", title: "Office Supplies", icon: "📎" },
  { id: "lb", title: "Luggage & Bags", icon: "🎒" },
  { id: "vp", title: "Vehicles & Parts", icon: "🚗" },
  { id: "fb", title: "Food, Beverages & Tobacco", icon: "🍔" },
  { id: "so", title: "Software", icon: "💻" },
  { id: "rc", title: "Religious & Ceremonial", icon: "🕯️" },
  { id: "se", title: "Services", icon: "🛠️" },
  { id: "bu", title: "Bundles", icon: "📦" },
  { id: "gc", title: "Gift Cards", icon: "🎁" },
];

export default function Index() {
  const [selectedFilter, setSelectedFilter] = useState<string | undefined>(
    "all"
  );
  const [nearbyListings, setNearbyListings] = useState<Listing[]>([]);
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [owners, setOwners] = useState<Record<string, Owner>>({});
  const [loadingNearby, setLoadingNearby] = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const { auth } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Get notifications for badge
  const { unreadCount } = useNotifications(currentUserId);

  // Get current user ID
  useEffect(() => {
    const getUserId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id)
      {
        setCurrentUserId(user.id);
      }
    };
    getUserId();
  }, []);

  // Refs to track if data has been loaded and prevent unnecessary refetches
  const hasLoadedNearby = useRef(false);
  const hasLoadedRecent = useRef(false);
  const hasLoadedOwners = useRef(false);
  const lastAuthToken = useRef<string | null>(null);
  const lastFilter = useRef<string | undefined>(undefined);

  useEffect(() => {
    // app opens on login
    let mounted = true;
    const checkAuth = async () => {
      try
      {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!session)
        {
          try
          {
            const t = setTimeout(() => router.replace("/login" as any), 0);
            return () => clearTimeout(t);
          } catch (e)
          {
            console.warn("router.replace failed:", e);
          }
        } else
        {
        }
      } catch (err)
      {
        console.warn("failed to get supabase session:", err);
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, [router]);


  useEffect(() => {
    const getLocation = async () => {
      try
      {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted")
        {
          console.log("Location permission denied");
          return;
        }

        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } catch (error)
      {
        console.error("Error getting location:", error);
      }
    };

    getLocation();
  }, []);

  const search = useSearchListings();

  useEffect(() => {
    const fetchNearbyListings = async () => {
      if (!auth.accessToken)
      {
        setLoadingNearby(false);
        return;
      }

      // Only fetch if auth token actually changed or filter changed, not just re-hydrated
      const tokenChanged = lastAuthToken.current !== auth.accessToken;
      const filterChanged = lastFilter.current !== selectedFilter;

      if (!tokenChanged && !filterChanged && hasLoadedNearby.current)
      {
        return; // Skip unnecessary refetch
      }

      lastAuthToken.current = auth.accessToken;
      lastFilter.current = selectedFilter;
      setLoadingNearby(true);

      try
      {
        if (selectedFilter === "all")
        {
          // Use nearby endpoint for "all" category
          const response = await fetch(
            `${SUPABASE_URL}/functions/v1/listings/nearby/`,
            {
              headers: {
                Authorization: `Bearer ${auth.accessToken}`,
              },
            }
          );
          const data = await response.json();
          if (Array.isArray(data))
          {
            // Sort by createdAt descending (most recent first)
            const sortedData = data.sort((a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setNearbyListings(sortedData);
          } else
          {
            console.error("Nearby listings response is not an array:", data);
            setNearbyListings([]);
          }
        } else
        {
          // Use search endpoint for specific categories
          const searchResults = await search({
            category_path: selectedFilter,
            q: "",
          });
          // Convert search results to match our Listing type
          const convertedResults = searchResults.map((result) => ({
            ...result,
            ownerId: result.ownerId || "",
            status: result.status || "available",
            condition: result.condition || "unknown",
            photoUrls: Array.isArray(result.photoUrls) ? result.photoUrls : [],
            expiresAt: result.expiresAt || null,
            attributes: result.attributes || {},
            preciseLocation: result.preciseLocation || null,
          })) as Listing[];
          // Sort by createdAt descending (most recent first)
          const sortedResults = convertedResults.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setNearbyListings(sortedResults);
        }
        hasLoadedNearby.current = true;
      } catch (error)
      {
        console.error("Error fetching listings:", error);
        setNearbyListings([]);
      } finally
      {
        setLoadingNearby(false);
      }
    };

    fetchNearbyListings();
  }, [auth.accessToken, selectedFilter, search]);

  useEffect(() => {
    const fetchRecentListings = async () => {
      if (!auth.accessToken)
      {
        setLoadingRecent(false);
        return;
      }

      // Only fetch if we haven't loaded yet or if it's been more than 5 minutes
      if (hasLoadedRecent.current)
      {
        return; // Skip unnecessary refetch
      }

      setLoadingRecent(true);
      try
      {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/listings/recent/`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const data = await response.json();
        if (Array.isArray(data))
        {
          setRecentListings(data);
        } else
        {
          console.error("Recent listings response is not an array:", data);
          setRecentListings([]);
        }
        hasLoadedRecent.current = true;
      } catch (error)
      {
        console.error("Error fetching recent listings:", error);
        setRecentListings([]);
      } finally
      {
        setLoadingRecent(false);
      }
    };

    fetchRecentListings();
  }, [auth.accessToken]);

  // Fetch owners for recent listings
  useEffect(() => {
    const fetchOwners = async () => {
      if (recentListings.length === 0 || !auth.accessToken) return;

      const ownerIds = [
        ...new Set(recentListings.map((listing) => listing.ownerId)),
      ];

      // Check if we already have all the needed owners
      const missingOwnerIds = ownerIds.filter((id) => !owners[id]);
      if (missingOwnerIds.length === 0 && hasLoadedOwners.current)
      {
        return; // Skip if we already have all owners
      }

      const fetchedOwners: Record<string, Owner> = { ...owners };

      await Promise.all(
        missingOwnerIds.map(async (ownerId) => {
          try
          {
            const response = await fetch(
              `${SUPABASE_URL}/functions/v1/users/${ownerId}`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
              }
            );
            const data = await response.json();
            fetchedOwners[ownerId] = data;
          } catch (error)
          {
            console.error(`Error fetching owner ${ownerId}:`, error);
          }
        })
      );

      setOwners(fetchedOwners);
      hasLoadedOwners.current = true;
    };

    fetchOwners();
  }, [recentListings, auth.accessToken]);

  // Manual refresh function for pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    // Reset all loading flags to allow fresh data fetch
    hasLoadedNearby.current = false;
    hasLoadedRecent.current = false;
    hasLoadedOwners.current = false;

    // Reset owners state
    setOwners({});

    // Trigger fresh data fetch by updating the auth token ref
    // This will cause the useEffect hooks to run again
    lastAuthToken.current = null;

    setRefreshing(false);
  }, []);

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingTop: 20,
          paddingBottom: 40,
          gap: 20,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        bounces={false}
        overScrollMode="never"
      >
        <Header
          title="Explore"
          icon="+"
          onIconPress={() => router.push("/post/post-screen-one")}
          notificationIcon={
            <View>
              <Ionicons
                name="notifications-outline"
                size={24}
                color={isDark ? "#fff" : "#000"}
              />
              {unreadCount > 0 && (
                <View style={indexStyles.badge}>
                  <ThemedText style={indexStyles.badgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </ThemedText>
                </View>
              )}
            </View>
          }
          onNotificationPress={() => router.push("/notifications" as any)}
        />
        <View>
          <SearchBar messaging={false} />
        </View>
        <View>
          <FilterChipRow
            items={[
              { id: "all", title: "All", icon: "🏠" },
              ...CATEGORIES,
            ]}
            selectedId={selectedFilter}
            onSelect={(id) => setSelectedFilter(id)}
          />
        </View>
        <ThemedView>
          <ThemedText type="subtitle" style={{ marginBottom: 12 }}>
            Free items near you
          </ThemedText>
          {loadingNearby ? (
            <ThemedText>Loading...</ThemedText>
          ) : nearbyListings && nearbyListings.length > 0 ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                // slight negative margins help balance gap spacing at edges on web
                marginHorizontal: Platform.OS === "web" ? -6 : 0,
              }}
            >
              {nearbyListings.map((listing) => (
                <Card
                  key={listing.id}
                  image={
                    listing.photoUrls.length > 0
                      ? { uri: listing.photoUrls[0] }
                      : require("../assets/images/icon.png")
                  }
                  title={listing.title}
                  distance={getDistance(listing.publicCenter, userLocation)}
                  timeAgo={getTimeAgo(listing.createdAt)}
                  status={listing.status}
                  onPress={() => {
                    router.push({
                      pathname: `/listing/${listing.id}` as any,
                      params: {
                        listingData: JSON.stringify(listing),
                      },
                    });
                  }}
                  style={{
                    // 4 columns on web (~24% each), keep 2 columns on mobile
                    width: Platform.OS === "web" ? "24%" : "48%",
                    minWidth: Platform.OS === "web" ? "24%" : "48%",
                    maxWidth: Platform.OS === "web" ? "24%" : "48%",
                  }}
                />
              ))}
            </View>
          ) : (
            <ThemedText>No nearby listings available</ThemedText>
          )}
        </ThemedView>
        <ThemedView style={{ marginTop: 24 }}>
          <ThemedText type="subtitle" style={{ marginBottom: 12 }}>
            Recently posted
          </ThemedText>
          {loadingRecent ? (
            <ThemedText>Loading...</ThemedText>
          ) : recentListings && recentListings.length > 0 ? (
            <View style={{ gap: 12 }}>
              {recentListings.map((listing) => {
                const owner = owners[listing.ownerId];
                return (
                  <HorizontalCard
                    key={listing.id}
                    image={
                      listing.photoUrls.length > 0
                        ? { uri: listing.photoUrls[0] }
                        : require("../assets/images/icon.png")
                    }
                    title={listing.title}
                    location={getDistance(listing.publicCenter, userLocation)}
                    timeAgo={getTimeAgo(listing.createdAt)}
                    status={listing.status}
                    posterImage={
                      owner?.photoUrl
                        ? { uri: owner.photoUrl }
                        : require("../assets/images/icon.png")
                    }
                    posterName={owner?.displayName || "Loading..."}
                    onPress={() => {
                      router.push({
                        pathname: `/listing/${listing.id}` as any,
                        params: {
                          listingData: JSON.stringify(listing),
                          ownerData: owner ? JSON.stringify(owner) : undefined,
                        },
                      });
                    }}
                  />
                );
              })}
            </View>
          ) : (
            <ThemedText>No recent listings available</ThemedText>
          )}
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const indexStyles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});
