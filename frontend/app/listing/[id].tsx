import { View, Pressable, Animated, Alert, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { ThemedView } from "../components/themed-view";
import { ThemedText } from "../components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { ThemedButton } from "../components/themed-button";
import { getDistance, getTimeAgo } from "../utils/location";
import { useAuth } from "../../lib/auth-context";
import { SUPABASE_URL } from "../../lib/supabase";
import { useThemeColor } from "../hooks/use-theme-color";

type Listing = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  condition: string;
  photoUrls: string[];
  expiresAt: string | null;
  attributes: Record<string, string>;
  categoryPath: string;
  publicCenter: string;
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

type Category = {
  category_path: string;
  category_name: string;
  attributes: string[];
};

export default function ListingDetail() {
  const { id, listingData, ownerData } = useLocalSearchParams();
  const router = useRouter();
  const { auth } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [owner, setOwner] = useState<Owner | null>(null);
  const [categoryName, setCategoryName] = useState<string>("");
  const [loadingListing, setLoadingListing] = useState(true);
  const [loadingOwner, setLoadingOwner] = useState(true);
  const [loadingCategory, setLoadingCategory] = useState(true);
  const [claimingProduct, setClaimingProduct] = useState(false);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [checkingClaim, setCheckingClaim] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  const IMAGE_HEIGHT = Platform.OS === "web" ? 420 : 300;

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const borderColor = useThemeColor({ light: '#e6e6e6', dark: '#333' }, 'border');

  const isLoading =
    loadingListing || loadingOwner || loadingCategory || checkingClaim;

  // Check auth and redirect to login if not authenticated
  useEffect(() => {
    if (!auth.accessToken)
    {
      router.replace("/login" as any);
    }
  }, [auth.accessToken, router]);

  useEffect(() => {
    const getLocation = async () => {
      try
      {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted")
        {
          const location = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      } catch (error)
      {
        console.error("Error getting location:", error);
      }
    };

    getLocation();
  }, []);

  useEffect(() => {
    if (listingData && typeof listingData === "string")
    {
      try
      {
        const parsedListing = JSON.parse(listingData);
        setListing(parsedListing);
        setLoadingListing(false);
        return;
      } catch (error)
      {
        console.error("Error parsing listing data:", error);
      }
    }

    const fetchListing = async () => {
      if (!auth.accessToken)
      {
        setLoadingListing(false);
        return;
      }

      try
      {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/listings/${id}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const data = await response.json();
        setListing(data);
      } catch (error)
      {
        console.error("Error fetching listing:", error);
      } finally
      {
        setLoadingListing(false);
      }
    };

    if (id)
    {
      fetchListing();
    }
  }, [id, listingData, auth.accessToken]);

  useEffect(() => {
    if (ownerData && typeof ownerData === "string")
    {
      try
      {
        const parsedOwner = JSON.parse(ownerData);
        setOwner(parsedOwner);
        setLoadingOwner(false);
        return;
      } catch (error)
      {
        console.error("Error parsing owner data:", error);
      }
    }

    const fetchOwner = async () => {
      if (!listing)
      {
        return;
      }

      if (!listing.ownerId)
      {
        setLoadingOwner(false);
        return;
      }

      if (!auth.accessToken)
      {
        setLoadingOwner(false);
        return;
      }

      try
      {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/users/${listing.ownerId}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const data = await response.json();
        setOwner(data);
      } catch (error)
      {
        console.error("Error fetching owner:", error);
      } finally
      {
        setLoadingOwner(false);
      }
    };

    fetchOwner();
  }, [listing, ownerData, auth.accessToken]);

  useEffect(() => {
    const fetchCategory = async () => {
      if (!listing)
      {
        return;
      }
      if (!listing.categoryPath)
      {
        setLoadingCategory(false);
        return;
      }
      if (!auth.accessToken)
      {
        setLoadingCategory(false);
        return;
      }
      try
      {
        const parts = listing.categoryPath.split(".");
        const parentPath = parts.slice(0, 2).join(".");

        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/taxonomy/categories?category_path=${parentPath}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const data: Category[] = await response.json();
        const category = data.find(
          (cat) => cat.category_path === listing.categoryPath
        );

        if (category)
        {
          setCategoryName(category.category_name);
        }
      } catch (error)
      {
        console.error("Error fetching category:", error);
      } finally
      {
        setLoadingCategory(false);
      }
    };

    fetchCategory();
  }, [listing, auth.accessToken]);

  useEffect(() => {
    const checkIfClaimed = async () => {
      if (!listing?.id)
      {
        setCheckingClaim(false);
        return;
      }

      if (!auth.accessToken)
      {
        setCheckingClaim(false);
        return;
      }

      try
      {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/claims?as=claimer&listing_id=${listing.id}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const data = await response.json();

        // Check if there are any claims for this listing
        if (data.claims && data.claims.length > 0)
        {
          setAlreadyClaimed(true);
        }
      } catch (error)
      {
        console.error("Error checking claim status:", error);
      } finally
      {
        setCheckingClaim(false);
      }
    };

    checkIfClaimed();
  }, [listing?.id, auth.accessToken]);

  const handleClaimProduct = async () => {
    if (!listing?.id || !auth.accessToken) return;

    setClaimingProduct(true);
    try
    {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/claims`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.accessToken}`,
        },
        body: JSON.stringify({
          listingId: listing.id,
        }),
      });

      if (response.ok)
      {
        setAlreadyClaimed(true);
        Alert.alert("Success!", "Your claim has been submitted successfully.", [
          {
            text: "OK",
          },
        ]);
      } else
      {
        const error = await response.json();
        Alert.alert(
          "Error",
          error.message || "Failed to claim product. Please try again."
        );
      }
    } catch (error)
    {
      console.error("Error claiming product:", error);
      Alert.alert("Error", "Failed to claim product. Please try again.");
    } finally
    {
      setClaimingProduct(false);
    }
  };

  const startChat = async () => {
    if (!listing)
    {
      return;
    }

    if (!auth.accessToken)
    {
      setLoadingListing(false);
      return;
    }

    try
    {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/messaging/conversations/${id}`,
        {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
          method: "POST"
        }
      );

      if (response.ok)
      {
        const conversation = await response.json();
        router.push({
          pathname: "/components/messages/message-chat",
          params: {
            id: conversation.id,
            ownerId: listing.ownerId,
            listingId: listing.id,
            listingTitle: listing.title,
            listingImage: listing.photoUrls?.[0] ?? "",
            ownerName: owner?.displayName ?? "User",
            ownerImage: owner?.photoUrl ?? "",
          },
        });
        return;
      } else
      {
        console.log("Error in sending a message, bad response", response)
      }

    } catch (error)
    {
      console.error("Error starting a chat with owner:", error);
    }
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  if (isLoading)
  {
    return (
      <ThemedView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ThemedText>Loading...</ThemedText>
      </ThemedView>
    );
  }

  if (!listing)
  {
    return (
      <ThemedView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ThemedText>Listing not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: IMAGE_HEIGHT,
          zIndex: 10,
        }}
      >
        <Image
          source={
            listing.photoUrls.length > 0
              ? { uri: listing.photoUrls[0] }
              : require("../../assets/images/icon.png")
          }
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />

        <Pressable
          onPress={() => router.back()}
          style={{
            position: "absolute",
            top: 50,
            left: 20,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            justifyContent: "center",
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Pressable>
      </View>

      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 100,
          backgroundColor: backgroundColor,
          opacity: headerOpacity,
          zIndex: 9,
          paddingTop: 50,
          paddingHorizontal: 60,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 3,
        }}
      >
        <ThemedText type="defaultSemiBold" numberOfLines={1}>
          {listing.title}
        </ThemedText>
      </Animated.View>

      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: IMAGE_HEIGHT,
          paddingBottom: 120,
        }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <ThemedView
          style={{
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            marginTop: 0,
            paddingTop: 20,
            paddingHorizontal: 20,
            paddingBottom: 20,
          }}
          lightColor="#fff"
          darkColor="#000"
        >
          <ThemedText type="title" style={{ marginBottom: 8 }}>
            {listing.title}
          </ThemedText>

          <ThemedText style={{ color: "#6b6b6b", marginBottom: 20 }}>
            {categoryName || listing.categoryPath} • {listing.condition} •{" "}
            {getDistance(listing.publicCenter, userLocation)}
          </ThemedText>

          {owner && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                marginBottom: 20,
              }}
            >
              <Image
                source={
                  owner.photoUrl
                    ? { uri: owner.photoUrl }
                    : require("../../assets/images/icon.png")
                }
                style={{ width: 48, height: 48, borderRadius: 24 }}
              />
              <View style={{ flex: 1 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                >
                  <ThemedText type="defaultSemiBold">
                    {owner.displayName}
                  </ThemedText>
                  {owner.ratingCount >= 0 && (
                    <>
                      <ThemedText style={{ color: "#FFD700", fontSize: 16 }}>
                        {"\u2605"}
                      </ThemedText>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ fontSize: 14 }}
                      >
                        {owner.ratingAvg.toFixed(1)}
                      </ThemedText>
                    </>
                  )}
                </View>
                <ThemedText style={{ color: "#6b6b6b", fontSize: 14 }}>
                  {owner.city || "Location not specified"}
                  {owner.ratingCount > 0 && ` • ${owner.ratingCount} ratings`}
                </ThemedText>
              </View>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: "#000",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 14,
                }}
              >
                <ThemedText style={{ fontSize: 14 }}>View profile</ThemedText>
              </View>
            </View>
          )}

          {listing.description && (
            <View style={{ marginBottom: 20 }}>
              <ThemedText type="subtitle" style={{ marginBottom: 8 }}>
                About this item
              </ThemedText>
              <ThemedText style={{ fontSize: 16, color: "#2c2c2c" }}>
                {listing.description}
              </ThemedText>
            </View>
          )}

          <View
            style={{
              height: 1,
              backgroundColor: "#e6e6e6",
              marginVertical: 16,
            }}
          />

          <ThemedText type="subtitle" style={{ marginBottom: 12 }}>
            Pickup details
          </ThemedText>
          <View style={{ gap: 8, marginBottom: 20 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <ThemedText style={{ color: "#4d4d4d", fontSize: 16 }}>
                Location
              </ThemedText>
              <ThemedText style={{ fontSize: 16 }}>
                {getDistance(listing.publicCenter, userLocation) || "Unknown"}
              </ThemedText>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <ThemedText style={{ color: "#4d4d4d", fontSize: 16 }}>
                Posted
              </ThemedText>
              <ThemedText style={{ fontSize: 16 }}>
                {getTimeAgo(listing.createdAt)}
              </ThemedText>
            </View>
          </View>

          <View
            style={{
              borderWidth: 1,
              borderColor: "#fdeca6",
              backgroundColor: "#fff9e6",
              padding: 12,
              borderRadius: 10,
              marginBottom: 20
            }}
          >
            <ThemedText type="defaultSemiBold" style={{ marginBottom: 6 }}>
              Safety first
            </ThemedText>
            <ThemedText style={{ color: "#3b3b3b" }}>
              Meet in a public place and trust your instincts. Never share
              personal information until you meet in person.
            </ThemedText>
          </View>

          <ThemedButton
            buttonType="primary"
            title={"Message owner"}
            onPress={startChat}
          />

        </ThemedView>
      </Animated.ScrollView>

      {/* Fixed Claim Button */}
      <ThemedView
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: 20,
          borderTopWidth: 1,
          borderTopColor: borderColor,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 8,
          zIndex: 100,
        }}
        lightColor="#fff"
        darkColor="#000"
      >
        <ThemedButton
          buttonType="primary"
          title={
            alreadyClaimed
              ? "Already claimed"
              : claimingProduct
                ? "Claiming..."
                : "Claim product"
          }
          onPress={handleClaimProduct}
          disabled={claimingProduct || alreadyClaimed}
        />
      </ThemedView>
    </ThemedView>
  );
}
