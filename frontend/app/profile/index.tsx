import * as React from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  Image,
  TouchableOpacity,
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import { ThemedView } from "../components/themed-view";
import { ThemedText } from "../components/themed-text";
import Header from "../components/header";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase, SUPABASE_URL } from "../../lib/supabase";
import { useAuth } from "../../lib/auth-context";
import { getMemberSince } from "../utils/date-utils";
import { ListingCard, EmptyListings } from "./listing-card";

type UserProfile = {
  id: string;
  displayName: string;
  photoUrl: string | null;
  ratingAvg: number;
  ratingCount: number;
  city: string | null;
  createdAt: string;
};

type UserStats = {
  listingsPosted: number;
  activeListings: number;
  completedListings: number;
  claimsReceived: number;
  claimsMade: number;
  memberSince: string;
};

type Listing = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  photoUrls: string[];
  city?: string;
  description?: string;
  condition?: string;
  ownerId?: string;
};

export default function Profile() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { auth } = useAuth();

  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [stats, setStats] = React.useState<UserStats | null>(null);
  const [listings, setListings] = React.useState<Listing[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [userId, setUserId] = React.useState<string | null>(null);
  const [authChecked, setAuthChecked] = React.useState(false);

  // Get user ID from auth
  React.useEffect(() => {
    let mounted = true;
    const getUserId = async () => {
      try
      {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!mounted) return;
        if (user?.id)
        {
          setUserId(user.id);
        } else
        {
          setLoading(false);
        }
        setAuthChecked(true);
      } catch (error)
      {
        console.error("Error getting user:", error);
        if (mounted)
        {
          setAuthChecked(true);
          setLoading(false);
        }
      }
    };
    getUserId();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch user profile, stats, and listings
  React.useEffect(() => {
    if (!userId || !auth.accessToken) return;

    let mounted = true;
    const fetchUserData = async () => {
      try
      {
        const [profileResponse, statsResponse, listingsResponse] =
          await Promise.all([
            fetch(`${SUPABASE_URL}/functions/v1/users/${userId}`, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${auth.accessToken}`,
              },
            }),
            fetch(`${SUPABASE_URL}/functions/v1/users/${userId}/stats`, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${auth.accessToken}`,
              },
            }),
            fetch(`${SUPABASE_URL}/functions/v1/listings?ownerId=${userId}`, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${auth.accessToken}`,
              },
            }),
          ]);

        if (mounted)
        {
          if (profileResponse.ok)
          {
            const profileData = await profileResponse.json();
            setProfile(profileData);
          }

          if (statsResponse.ok)
          {
            const statsData = await statsResponse.json();
            setStats(statsData.stats); // Extract the nested stats object
          }

          if (listingsResponse.ok)
          {
            const listingsData = await listingsResponse.json();
            if (Array.isArray(listingsData))
            {
              setListings(listingsData.slice(0, 2));
            }
          }
        }
      } catch (error)
      {
        console.error("Error fetching user data:", error);
      } finally
      {
        if (mounted) setLoading(false);
      }
    };

    fetchUserData();
    return () => {
      mounted = false;
    };
  }, [userId, auth.accessToken]);

  if (loading || !authChecked)
  {
    return (
      <ThemedView
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color="#FA2B36" />
        <ThemedText style={{ marginTop: 12 }}>Loading profile...</ThemedText>
      </ThemedView>
    );
  }

  if (!userId || !profile)
  {
    return (
      <ThemedView style={{ flex: 1 }}>
        <Header title="Profile" />
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <ThemedText
            type="subtitle"
            style={{ marginBottom: 12, textAlign: "center" }}
          >
            Please log in to view your profile
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/login" as any)}
            style={{
              backgroundColor: "#007AFF",
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 8,
            }}
          >
            <ThemedText style={{ color: "#fff", fontWeight: "600" }}>
              Log in
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header
          title="Profile"
          icon="settings"
          onIconPress={() => router.push("/profile/settings" as any)}
        />
        <View
          style={[styles.profileHeader, isDark && styles.profileHeaderDark]}
        >
          {/* Profile Image */}
          <View style={styles.imageContainer}>
            {profile.photoUrl ? (
              <Image
                source={{ uri: profile.photoUrl }}
                style={styles.profileImage}
              />
            ) : (
              <View style={[styles.profileImage, styles.placeholderImage]}>
                <Ionicons name="image-outline" size={48} color="#9ca3af" />
              </View>
            )}
          </View>

          {/* Name */}
          <ThemedText type="title" style={{ marginTop: 16, marginBottom: 8 }}>
            {profile.displayName || "User"}
          </ThemedText>

          {/* Location */}
          {profile.city && (
            <View style={styles.locationContainer}>
              <Ionicons name="location-outline" size={16} color="#6b7280" />
              <ThemedText
                style={{ fontSize: 14, color: "#6b7280", marginLeft: 4 }}
              >
                {profile.city}
              </ThemedText>
            </View>
          )}

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <ThemedText type="title" style={{ fontSize: 24 }}>
                {stats?.listingsPosted || 0}
              </ThemedText>
              <ThemedText style={{ fontSize: 14, color: "#6b7280" }}>
                Items shared
              </ThemedText>
            </View>
            <View
              style={[styles.statDivider, isDark && styles.statDividerDark]}
            />
            <View style={styles.statItem}>
              <ThemedText type="title" style={{ fontSize: 24 }}>
                {stats?.claimsMade || 0}
              </ThemedText>
              <ThemedText style={{ fontSize: 14, color: "#6b7280" }}>
                Items claimed
              </ThemedText>
            </View>
            <View
              style={[styles.statDivider, isDark && styles.statDividerDark]}
            />
            <View style={styles.statItem}>
              <ThemedText type="title" style={{ fontSize: 24 }}>
                {getMemberSince(profile.createdAt)}
              </ThemedText>
              <ThemedText style={{ fontSize: 14, color: "#6b7280" }}>
                Member since
              </ThemedText>
            </View>
          </View>
        </View>
        {/* Quick Actions */}
        <View>
          <ThemedText
            type="subtitle"
            style={{ marginBottom: 12, paddingHorizontal: 20 }}
          >
            Quick Actions
          </ThemedText>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={[styles.actionCard, isDark && styles.actionCardDark]}
              onPress={() => router.push("/my-claims" as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#3B82F6" }]}>
                <Ionicons name="hand-right-outline" size={24} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">My Claims</ThemedText>
                <ThemedText style={{ fontSize: 12, color: "#6b7280" }}>
                  View your claim requests
                </ThemedText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, isDark && styles.actionCardDark]}
              onPress={() => router.push("/my-listings" as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#8B5CF6" }]}>
                <Ionicons name="list-outline" size={24} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">My Listings</ThemedText>
                <ThemedText style={{ fontSize: 12, color: "#6b7280" }}>
                  Manage your posted items
                </ThemedText>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, isDark && styles.dividerDark]} />

        {/* Recent Listings */}
        <View>
          <ThemedText
            type="subtitle"
            style={{ marginBottom: 12, paddingHorizontal: 20 }}
          >
            Recent Listings
          </ThemedText>
          {listings.length > 0 ? (
            <View style={{ paddingHorizontal: 20, gap: 12 }}>
              {listings.map((listing: Listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isDark={isDark}
                  onPress={() => {
                    // Always navigate to listing detail first
                    router.push(`/listing/${listing.id}` as any);
                  }}
                  onEditPress={() => {
                    // If user taps the edit icon, go directly to edit flow
                    router.push(`/listing/${listing.id}/edit` as any);
                  }}
                />
              ))}
              <TouchableOpacity
                onPress={() => router.push("/my-listings" as any)}
                style={styles.seeMoreButton}
              >
                <ThemedText style={styles.seeMoreText}>
                  See all listings
                </ThemedText>
                <Ionicons name="arrow-forward" size={16} color="#3B82F6" />
              </TouchableOpacity>
            </View>
          ) : (
            <EmptyListings />
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    backgroundColor: "#fff",
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  profileHeaderDark: {
    backgroundColor: "#000",
    borderBottomColor: "#374151",
  },
  imageContainer: {
    width: 100,
    height: 100,
    borderRadius: 16,
    overflow: "hidden",
  },
  profileImage: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: "row",
    marginTop: 24,
    width: "100%",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#e5e7eb",
  },
  statDividerDark: {
    backgroundColor: "#374151",
  },

  quickActionsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
    gap: 16,
  },
  actionCardDark: {
    backgroundColor: "#111827",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
  },
  dividerDark: {
    backgroundColor: "#374151",
  },
  seeMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
  },
  seeMoreText: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "600",
  },
});
