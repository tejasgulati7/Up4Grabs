import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import { ThemedButton } from "./components/themed-button";
import Header from "./components/header";
import { useAuth } from "../lib/auth-context";
import { supabase, SUPABASE_URL } from "../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";

type Listing = {
  id: string;
  title: string;
  description: string;
  photoUrls: string[];
  status: string;
  createdAt: string;
  ownerId: string;
};

export default function MyListings() {
  const router = useRouter();
  const { auth } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingListingId, setDeletingListingId] = useState<string | null>(null);

  const fetchListings = async () => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Query listings directly from Supabase without taxonomy enrichment
      const { data, error } = await supabase
        .from('Listing')
        .select('id, title, description, photoUrls, status, createdAt, ownerId')
        .eq('ownerId', user.id)
        .order('createdAt', { ascending: false });

      if (error) {
        console.error("Error fetching listings:", error);
      } else if (data) {
        setListings(data);
      }
    } catch (error) {
      console.error("Error fetching listings:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchListings();
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!auth.accessToken) return;

    setDeletingListingId(listingId);
    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/listings/${listingId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        }
      );

      if (response.ok) {
        // Refresh listings after deletion
        await fetchListings();
      } else {
        const error = await response.json();
        console.error("Error deleting listing:", error);
      }
    } catch (error) {
      console.error("Error deleting listing:", error);
    } finally {
      setDeletingListingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "#10B981";
      case "reserved":
        return "#F59E0B";
      case "taken":
        return "#6366F1";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "available":
        return "Available";
      case "reserved":
        return "Reserved";
      case "taken":
        return "Taken";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <ThemedText style={{ marginTop: 16 }}>Loading your listings...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Header title="My Listings" />

        <ThemedText style={{ fontSize: 14, color: "#6b7280", marginBottom: 20 }}>
          Manage all your posted items
        </ThemedText>

        {listings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="list-outline" size={64} color="#9ca3af" />
            <ThemedText style={{ fontSize: 18, marginTop: 16, marginBottom: 8 }}>
              No Listings Yet
            </ThemedText>
            <ThemedText style={{ fontSize: 14, color: "#6b7280", textAlign: "center" }}>
              When you post items, they'll appear here
            </ThemedText>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {listings.map((listing) => (
              <View key={listing.id} style={[styles.listingCard, isDark && styles.listingCardDark]}>
                <TouchableOpacity
                  onPress={() => router.push(`/listing/${listing.id}` as any)}
                >
                  <View style={styles.listingContent}>
                    {/* Listing Image */}
                    {listing.photoUrls?.[0] && (
                      <Image
                        source={{ uri: listing.photoUrls[0] }}
                        style={styles.listingImage}
                        contentFit="cover"
                      />
                    )}

                    {/* Listing Info */}
                    <View style={{ flex: 1 }}>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ fontSize: 16, marginBottom: 4 }}
                      >
                        {listing.title}
                      </ThemedText>

                      {/* Status Badge */}
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(listing.status) + "20" },
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.statusText,
                            { color: getStatusColor(listing.status) },
                          ]}
                        >
                          {getStatusText(listing.status)}
                        </ThemedText>
                      </View>

                      {/* Date */}
                      <ThemedText
                        style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}
                      >
                        Posted: {new Date(listing.createdAt).toLocaleDateString()}
                      </ThemedText>
                    </View>

                    {/* Arrow Icon */}
                    <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
                  </View>
                </TouchableOpacity>

                {/* Delete Button - only show for available listings */}
                {listing.status === "available" && (
                  <ThemedButton
                    buttonType="primary"
                    title={deletingListingId === listing.id ? "Deleting..." : "Delete Listing"}
                    onPress={() => handleDeleteListing(listing.id)}
                    disabled={deletingListingId !== null}
                    style={{ backgroundColor: "#dc2626", marginTop: 12 }}
                  />
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  listingCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  listingCardDark: {
    backgroundColor: "#1f2937",
  },
  listingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listingImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
