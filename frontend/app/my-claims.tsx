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
import { SUPABASE_URL } from "../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";

type Claim = {
  id: string;
  listing_id: string;
  owner_id: string;
  claimer_id: string;
  status: "pending" | "accepted" | "cancelled" | "completed";
  created_at: string;
  updated_at: string;
  listing?: {
    id: string;
    title: string;
    photoUrls: string[];
    status: string;
  };
};

export default function MyClaims() {
  const router = useRouter();
  const { auth } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingClaimId, setCancellingClaimId] = useState<string | null>(null);

  const fetchClaims = async () => {
    if (!auth.accessToken) return;

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/claims?as=claimer`,
        {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        }
      );
      const data = await response.json();

      // Fetch listing details for each claim
      const claimsWithListings = await Promise.all(
        (data.claims || []).map(async (claim: Claim) => {
          try {
            const listingResponse = await fetch(
              `${SUPABASE_URL}/functions/v1/listings/${claim.listing_id}`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
              }
            );
            if (listingResponse.ok) {
              const listingData = await listingResponse.json();
              return { ...claim, listing: listingData };
            }
          } catch (err) {
            console.error("Error fetching listing:", err);
          }
          return claim;
        })
      );

      setClaims(claimsWithListings);
    } catch (error) {
      console.error("Error fetching claims:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [auth.accessToken]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchClaims();
  };

  const handleCancelClaim = async (claimId: string) => {
    if (!auth.accessToken) return;

    setCancellingClaimId(claimId);
    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/claims/${claimId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.accessToken}`,
          },
          body: JSON.stringify({
            status: "cancelled",
          }),
        }
      );

      if (response.ok) {
        // Refresh claims after cancellation
        await fetchClaims();
      } else {
        const error = await response.json();
        console.error("Error cancelling claim:", error);
      }
    } catch (error) {
      console.error("Error cancelling claim:", error);
    } finally {
      setCancellingClaimId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#F59E0B";
      case "accepted":
        return "#10B981";
      case "cancelled":
        return "#EF4444";
      case "completed":
        return "#6366F1";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "accepted":
        return "Accepted";
      case "cancelled":
        return "Not Selected";
      case "completed":
        return "Completed";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <ThemedText style={{ marginTop: 16 }}>Loading your claims...</ThemedText>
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
        <Header title="My Claims" />

        <ThemedText style={{ fontSize: 14, color: "#6b7280", marginBottom: 20 }}>
          Track all your item requests and their statuses
        </ThemedText>

        {claims.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="hand-right-outline" size={64} color="#9ca3af" />
            <ThemedText style={{ fontSize: 18, marginTop: 16, marginBottom: 8 }}>
              No Claims Yet
            </ThemedText>
            <ThemedText style={{ fontSize: 14, color: "#6b7280", textAlign: "center" }}>
              When you request items, they'll appear here
            </ThemedText>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {claims.map((claim) => (
              <View key={claim.id} style={[styles.claimCard, isDark && styles.claimCardDark]}>
                <TouchableOpacity
                  onPress={() =>
                    claim.listing
                      ? router.push(`/listing/${claim.listing.id}` as any)
                      : null
                  }
                >
                  <View style={styles.claimContent}>
                    {/* Listing Image */}
                    {claim.listing?.photoUrls?.[0] && (
                      <Image
                        source={{ uri: claim.listing.photoUrls[0] }}
                        style={styles.listingImage}
                        contentFit="cover"
                      />
                    )}

                    {/* Claim Info */}
                    <View style={{ flex: 1 }}>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ fontSize: 16, marginBottom: 4 }}
                      >
                        {claim.listing?.title || "Item"}
                      </ThemedText>

                      {/* Status Badge */}
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(claim.status) + "20" },
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.statusText,
                            { color: getStatusColor(claim.status) },
                          ]}
                        >
                          {getStatusText(claim.status)}
                        </ThemedText>
                      </View>

                      {/* Date */}
                      <ThemedText
                        style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}
                      >
                        Requested: {new Date(claim.created_at).toLocaleDateString()}
                      </ThemedText>

                      {/* Listing Status */}
                      {claim.listing?.status && (
                        <ThemedText
                          style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}
                        >
                          Item status: {claim.listing.status}
                        </ThemedText>
                      )}
                    </View>

                    {/* Arrow Icon */}
                    <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
                  </View>
                </TouchableOpacity>

                {/* Cancel Button for Pending Claims */}
                {claim.status === "pending" && (
                  <ThemedButton
                    buttonType="primary"
                    title={cancellingClaimId === claim.id ? "Cancelling..." : "Cancel Claim Request"}
                    onPress={() => handleCancelClaim(claim.id)}
                    disabled={cancellingClaimId !== null}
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
  claimCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  claimCardDark: {
    backgroundColor: "#1f2937",
  },
  claimContent: {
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
