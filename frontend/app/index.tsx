import { Card } from "./components/home/card";
import { HorizontalCard } from "./components/home/horizontal-card";
import { ThemedText } from "./components/themed-text";
import { ScrollView, View } from "react-native";
import { ThemedView } from "./components/themed-view";
import { SearchBar } from "./components/home/search-bar";
import { FilterChipRow } from "./components/home/filter-chip-row";
import { useSearchListings } from "./hooks/use-search-listings";
import React, { useState, useEffect } from "react";
import { supabase, SUPABASE_URL } from "../lib/supabase";

import Header from "./components/header";
import { useAuth } from "../lib/auth-context";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { getDistance, getTimeAgo } from "./utils/location";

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

export default function Index() {
  const [selectedFilter, setSelectedFilter] = useState<string | undefined>(
    "all"
  );
  const [nearbyListings, setNearbyListings] = useState<Listing[]>([]);
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [owners, setOwners] = useState<Record<string, Owner>>({});
  const [loadingNearby, setLoadingNearby] = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const { auth } = useAuth();
  const router = useRouter();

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
            setNearbyListings(data);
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
            q: ""
          });
          // Convert search results to match our Listing type
          const convertedResults = searchResults.map(result => ({
            ...result,
            ownerId: result.ownerId || '',
            status: result.status || 'available',
            condition: result.condition || 'unknown',
            photoUrls: Array.isArray(result.photoUrls) ? result.photoUrls : [],
            expiresAt: result.expiresAt || null,
            attributes: result.attributes || {},
            preciseLocation: result.preciseLocation || null,
          })) as Listing[];
          setNearbyListings(convertedResults);
        }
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

      const fetchedOwners: Record<string, Owner> = {};

      await Promise.all(
        ownerIds.map(async (ownerId) => {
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
    };

    fetchOwners();
  }, [recentListings, auth.accessToken]);

  return (
    <ThemedView style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 20, marginBottom: 12 }}>
        <Header
          title="Up4Grabs"
          icon="+"
          onIconPress={() => router.push("/post/post-screen-one")}
        />
        <View style={{ marginTop: 15 }}>
          <SearchBar />
        </View>
        <View style={{ marginTop: 15 }}>
          <FilterChipRow
            items={[
              { id: "all", title: "All", icon: "🏠" },
              { id: "fr", title: "Furniture", icon: "🪑" },
              { id: "el", title: "Electronics", icon: "📱" },
              { id: "aa", title: "Clothing", icon: "👕" },
            ]}
            selectedId={selectedFilter}
            onSelect={(id) => setSelectedFilter(id)}
          />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingTop: 10,
          gap: 15,
        }}
      >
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
                marginHorizontal: -6,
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
                  favorite={false}
                  onPress={() => {
                    router.push({
                      pathname: `/listing/${listing.id}` as any,
                      params: {
                        listingData: JSON.stringify(listing),
                      },
                    });
                  }}
                  onFavoritePress={(next) =>
                    console.log("favorite now", listing.id, next)
                  }
                  style={{
                    width: "48%",
                    minWidth: "48%",
                    maxWidth: "48%",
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
                    favorite={false}
                    posterImage={
                      owner?.photoUrl
                        ? { uri: owner.photoUrl }
                        : require("../assets/images/icon.png")
                    }
                    posterName={owner?.displayName || "Loading..."}
                    posterRating={
                      owner?.ratingCount >= 0
                        ? owner.ratingAvg.toFixed(1)
                        : undefined
                    }
                    onPress={() => {
                      router.push({
                        pathname: `/listing/${listing.id}` as any,
                        params: {
                          listingData: JSON.stringify(listing),
                          ownerData: owner ? JSON.stringify(owner) : undefined,
                        },
                      });
                    }}
                    onFavoritePress={(next) =>
                      console.log("favorite now", listing.id, next)
                    }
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
