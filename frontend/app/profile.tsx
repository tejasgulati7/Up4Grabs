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
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase, SUPABASE_URL } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";
import { getTimeAgo, getMemberSince } from "./utils/date-utils";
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
  totalListed: number;
  totalClaimed: number;
};

type Listing = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  photoUrls: string[];
  views?: number;
  interested?: number;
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
        }
      } catch (error)
      {
        console.error("Error getting user:", error);
      } finally
      {
        if (mounted) setLoading(false);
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
        // Fetch user profile
        const profileResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/users/${userId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );

        if (profileResponse.ok && mounted)
        {
          const profileData = await profileResponse.json();
          setProfile(profileData);
        }

        // Fetch user stats
        const statsResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/users/${userId}/stats`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );

        if (statsResponse.ok && mounted)
        {
          const statsData = await statsResponse.json();
          setStats(statsData);
        }

        // Fetch user listings
        const listingsResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/listings?ownerId=${userId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );

        if (listingsResponse.ok && mounted)
        {
          const listingsData = await listingsResponse.json();
          if (Array.isArray(listingsData))
          {
            setListings(listingsData.slice(0, 10)); // Show only first 10
          }
        }
      } catch (error)
      {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
    return () => {
      mounted = false;
    };
  }, [userId, auth.accessToken]);

  if (loading)
  {
    return (
      <ThemedView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
        <ThemedText style={{ marginTop: 12 }}>Loading profile...</ThemedText>
      </ThemedView>
    );
  }

  if (!userId || !profile)
  {
    return (
      <ThemedView style={{ flex: 1 }}>
        <Header title="Profile" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 20 }}>
          <ThemedText type="subtitle" style={{ marginBottom: 12, textAlign: "center" }}>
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
        <Header title="Profile" />
        <View style={[styles.profileHeader, isDark && styles.profileHeaderDark]}>
          {/* Profile Image */}
          <View style={styles.imageContainer}>
            {profile.photoUrl ? (
              <Image source={{ uri: profile.photoUrl }} style={styles.profileImage} />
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

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={20} color="#FFA500" />
            <ThemedText style={{ fontSize: 16, marginLeft: 4 }}>
              {profile.ratingAvg.toFixed(1)}
            </ThemedText>
            <ThemedText style={{ fontSize: 16, color: "#6b7280", marginLeft: 4 }}>
              · {profile.ratingCount} reviews
            </ThemedText>
          </View>

          {/* Location */}
          {profile.city && (
            <View style={styles.locationContainer}>
              <Ionicons name="location-outline" size={16} color="#6b7280" />
              <ThemedText style={{ fontSize: 14, color: "#6b7280", marginLeft: 4 }}>
                {profile.city}
              </ThemedText>
            </View>
          )}

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <ThemedText type="title" style={{ fontSize: 24 }}>
                {stats?.totalListed || 0}
              </ThemedText>
              <ThemedText style={{ fontSize: 14, color: "#6b7280" }}>
                Items shared
              </ThemedText>
            </View>
            <View style={[styles.statDivider, isDark && styles.statDividerDark]} />
            <View style={styles.statItem}>
              <ThemedText type="title" style={{ fontSize: 24 }}>
                {stats?.totalClaimed || 0}
              </ThemedText>
              <ThemedText style={{ fontSize: 14, color: "#6b7280" }}>
                Items claimed
              </ThemedText>
            </View>
            <View style={[styles.statDivider, isDark && styles.statDividerDark]} />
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
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <ThemedText type="subtitle" style={{ marginBottom: 12, paddingHorizontal: 20 }}>
            Quick Actions
          </ThemedText>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={[styles.actionCard, isDark && styles.actionCardDark]}
              onPress={() => router.push("/post/post-screen-one" as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#EF4444" }]}>
                <Ionicons name="gift-outline" size={24} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">Post Item</ThemedText>
                <ThemedText style={{ fontSize: 12, color: "#6b7280" }}>
                  Share something new
                </ThemedText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, isDark && styles.actionCardDark]}
              onPress={() => router.push("/watchlist" as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#3B82F6" }]}>
                <Ionicons name="calendar-outline" size={24} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">My Activity</ThemedText>
                <ThemedText style={{ fontSize: 12, color: "#6b7280" }}>
                  View history
                </ThemedText>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Listings */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <ThemedText type="subtitle" style={{ marginBottom: 12, paddingHorizontal: 20 }}>
            My Recent Listings
          </ThemedText>
          {listings.length > 0 ? (
            <View style={{ paddingHorizontal: 20, gap: 12 }}>
              {listings.map((listing: Listing) => (
                <TouchableOpacity
                  key={listing.id}
                  style={[styles.listingCard, isDark && styles.listingCardDark]}
                  onPress={() => router.push(`/listing/${listing.id}` as any)}
                >
                  <View style={styles.listingImage}>
                    {listing.photoUrls && listing.photoUrls.length > 0 ? (
                      <Image
                        source={{ uri: listing.photoUrls[0] }}
                        style={{ width: "100%", height: "100%", borderRadius: 8 }}
                      />
                    ) : (
                      <View style={styles.placeholderListingImage}>
                        <Ionicons name="image-outline" size={32} color="#9ca3af" />
                      </View>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText type="defaultSemiBold">{listing.title}</ThemedText>
                    <View style={styles.listingStatus}>
                      <View
                        style={[
                          styles.statusBadge,
                          listing.status === "available"
                            ? styles.statusActive
                            : styles.statusClaimed,
                        ]}
                      >
                        <ThemedText
                          style={{
                            fontSize: 12,
                            color:
                              listing.status === "available" ? "#059669" : "#3B82F6",
                            fontWeight: "600",
                          }}
                        >
                          {listing.status === "available" ? "Active" : "Claimed"}
                        </ThemedText>
                      </View>
                      <ThemedText style={{ fontSize: 12, color: "#6b7280", marginLeft: 8 }}>
                        {getTimeAgo(listing.createdAt)}
                      </ThemedText>
                    </View>
                    <ThemedText style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>
                      {listing.views || 0} views · {listing.interested || 0} interested
                    </ThemedText>
                  </View>
                  <Ionicons name="create-outline" size={20} color="#6b7280" />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={{ alignItems: "center", paddingVertical: 40 }}>
              <Ionicons name="folder-open-outline" size={48} color="#9ca3af" />
              <ThemedText style={{ color: "#6b7280", marginTop: 12 }}>
                No listings yet
              </ThemedText>
            </View>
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
    backgroundColor: "#1f2937",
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
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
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
  section: {
    backgroundColor: "#fff",
    paddingVertical: 20,
    marginTop: 12,
  },
  sectionDark: {
    backgroundColor: "#1f2937",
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
  listingCard: {
    flexDirection: "row",
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 12,
    gap: 12,
    alignItems: "center",
  },
  listingCardDark: {
    backgroundColor: "#111827",
  },
  listingImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    overflow: "hidden",
  },
  placeholderListingImage: {
    width: "100%",
    height: "100%",
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  listingStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusActive: {
    backgroundColor: "#d1fae5",
  },
  statusClaimed: {
    backgroundColor: "#dbeafe",
  },
});