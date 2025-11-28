import { View, Pressable, Animated, Alert, FlatList, Modal, Dimensions, StyleSheet, Platform } from "react-native";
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
import { SUPABASE_URL, supabase } from "../../lib/supabase";
import { useThemeColor } from "../hooks/use-theme-color";
import { LinearGradient } from "expo-linear-gradient";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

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
  attributesText?: Record<string, string>;
  categoryPath: string;
  categoryPathText?: string;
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

export default function ListingDetail() {
  const { id, listingData, ownerData } = useLocalSearchParams();
  const router = useRouter();
  const { auth } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [owner, setOwner] = useState<Owner | null>(null);
  const [loadingListing, setLoadingListing] = useState(true);
  const [loadingOwner, setLoadingOwner] = useState(true);
  const [claimingProduct, setClaimingProduct] = useState(false);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [claimAccepted, setClaimAccepted] = useState(false);
  const [checkingClaim, setCheckingClaim] = useState(true);
  const [hasAcceptedClaim, setHasAcceptedClaim] = useState(false);
  const [userClaimId, setUserClaimId] = useState<string | null>(null);
  const [cancellingClaim, setCancellingClaim] = useState(false);
  const [deletingListing, setDeletingListing] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [claims, setClaims] = useState<any[]>([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const [acceptingClaimId, setAcceptingClaimId] = useState<string | null>(null);
  const [totalClaimCount, setTotalClaimCount] = useState(0);
  const [acceptedClaim, setAcceptedClaim] = useState<any | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  const isOwner = currentUserId === listing?.ownerId;

  const IMAGE_HEIGHT = Platform.OS === "web" ? 420 : 300;

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');

  const isLoading =
    loadingListing || loadingOwner || checkingClaim;

  // Check auth and redirect to login if not authenticated
  useEffect(() => {
    if (!auth.accessToken)
    {
      router.replace("/login" as any);
    }
  }, [auth.accessToken, router]);

  // Get current user ID
  useEffect(() => {
    let mounted = true;
    const getCurrentUser = async () => {
      try
      {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!mounted) return;
        if (user?.id)
        {
          setCurrentUserId(user.id);
        }
      } catch (error)
      {
        console.error("Error getting current user:", error);
      }
    };
    getCurrentUser();
    return () => {
      mounted = false;
    };
  }, []);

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

        // Check if the current user has a pending claim for this listing
        const pendingClaim = data.claims?.find(
          (claim: any) => claim.status === 'pending'
        );
        if (pendingClaim)
        {
          setAlreadyClaimed(true);
          setUserClaimId(pendingClaim.id);
        }

        // Check if the current user has an accepted claim for this listing
        const acceptedClaim = data.claims?.find(
          (claim: any) => claim.status === 'accepted'
        );
        if (acceptedClaim)
        {
          setClaimAccepted(true);
          setUserClaimId(acceptedClaim.id);
        }

        // Fetch total claim count for this listing (all pending claims)
        const totalResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/claims?listing_id=${listing.id}&status=pending`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const totalData = await totalResponse.json();
        setTotalClaimCount(totalData.count || 0);

        // Check if there's any accepted claim for this listing (from anyone)
        const acceptedResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/claims?listing_id=${listing.id}&status=accepted`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const acceptedData = await acceptedResponse.json();
        setHasAcceptedClaim(acceptedData.claims && acceptedData.claims.length > 0);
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

  // Fetch claims for owners
  useEffect(() => {
    const fetchClaims = async () => {
      if (!listing?.id || !auth.accessToken || !isOwner)
      {
        return;
      }

      setLoadingClaims(true);
      try
      {
        // Fetch pending claims
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/claims?as=owner&listing_id=${listing.id}&status=pending`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const data = await response.json();

        // Fetch user profiles for each claimer
        const claimsWithProfiles = await Promise.all(
          (data.claims || []).map(async (claim: any) => {
            try
            {
              const userResponse = await fetch(
                `${SUPABASE_URL}/functions/v1/users/${claim.claimer_id}`,
                {
                  headers: {
                    Authorization: `Bearer ${auth.accessToken}`,
                  },
                }
              );
              if (userResponse.ok)
              {
                const userData = await userResponse.json();
                return { ...claim, claimer: userData };
              }
            } catch (err)
            {
              console.error("Error fetching claimer profile:", err);
            }
            return claim;
          })
        );

        setClaims(claimsWithProfiles);

        // Fetch accepted claim if any
        const acceptedResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/claims?as=owner&listing_id=${listing.id}&status=accepted`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const acceptedData = await acceptedResponse.json();

        if (acceptedData.claims && acceptedData.claims.length > 0)
        {
          const acceptedClaimData = acceptedData.claims[0];

          // Fetch claimer profile for accepted claim
          try
          {
            const userResponse = await fetch(
              `${SUPABASE_URL}/functions/v1/users/${acceptedClaimData.claimer_id}`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
              }
            );
            if (userResponse.ok)
            {
              const userData = await userResponse.json();
              setAcceptedClaim({ ...acceptedClaimData, claimer: userData });
            } else
            {
              setAcceptedClaim(acceptedClaimData);
            }
          } catch (err)
          {
            console.error("Error fetching accepted claimer profile:", err);
            setAcceptedClaim(acceptedClaimData);
          }
        } else
        {
          setAcceptedClaim(null);
        }
      } catch (error)
      {
        console.error("Error fetching claims:", error);
      } finally
      {
        setLoadingClaims(false);
      }
    };

    fetchClaims();
  }, [listing?.id, auth.accessToken, isOwner]);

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

  const handleCancelClaim = async () => {
    if (!userClaimId || !auth.accessToken) return;

    setCancellingClaim(true);
    try
    {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/claims/${userClaimId}`,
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

      if (response.ok)
      {
        setAlreadyClaimed(false);
        setUserClaimId(null);
        Alert.alert("Success", "Your claim has been cancelled successfully.");
      } else
      {
        const error = await response.json();
        Alert.alert("Error", error.error || "Failed to cancel claim");
      }
    } catch (error)
    {
      console.error("Error cancelling claim:", error);
      Alert.alert("Error", "Failed to cancel claim. Please try again.");
    } finally
    {
      setCancellingClaim(false);
    }
  };

  const handleAcceptClaim = async (claimId: string) => {
    if (!auth.accessToken || !listing?.id) return;

    setAcceptingClaimId(claimId);
    try
    {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/claims/${claimId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.accessToken}`,
          },
          body: JSON.stringify({
            status: "accepted",
          }),
        }
      );

      if (response.ok)
      {
        // Refresh claims and listing
        const claimsResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/claims?as=owner&listing_id=${listing.id}&status=pending`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const claimsData = await claimsResponse.json();
        setClaims(claimsData.claims || []);

        // Refresh listing to get updated status
        const listingResponse = await fetch(
          `${SUPABASE_URL}/functions/v1/listings/${listing.id}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        const listingData = await listingResponse.json();
        setListing(listingData);

        Alert.alert("Success", "Claim accepted successfully!");
      } else
      {
        const error = await response.json();
        Alert.alert("Error", error.error || "Failed to accept claim");
      }
    } catch (error)
    {
      console.error("Error accepting claim:", error);
      Alert.alert("Error", "Failed to accept claim. Please try again.");
    } finally
    {
      setAcceptingClaimId(null);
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

  const startChatWithClaimer = async (claimerId: string, claimerName: string, claimerPhoto: string) => {
    if (!listing)
    {
      return;
    }

    if (!auth.accessToken)
    {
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
            ownerId: claimerId, // The claimer is the "other party" in this conversation
            listingId: listing.id,
            listingTitle: listing.title,
            listingImage: listing.photoUrls?.[0] ?? "",
            ownerName: claimerName,
            ownerImage: claimerPhoto,
          },
        });
        return;
      } else
      {
        console.log("Error in sending a message, bad response", response)
      }

    } catch (error)
    {
      console.error("Error starting a chat with claimer:", error);
    }
  };

  const startChatBot = async () => {
    if (!auth.accessToken)
    {
      setLoadingListing(false);
      return;
    }

    if (owner && listing)
    {
      router.push({
        pathname: "/components/messages/message-chat",
        params: {
          id: null,
          ownerId: null,
          listingId: listing.id,
          listingTitle: listing.title,
          listingImage: listing.photoUrls.length > 0 ? listing.photoUrls[0] : null,
          ownerName: null,
          ownerImage: null,
          chatbot: "true",
        },
      })
    }
  };

  const handleDeleteListing = () => {
    if (!listing?.id || !auth.accessToken)
    {
      return;
    }

    setDeleteConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!listing?.id || !auth.accessToken) return;

    setDeleteConfirmVisible(false);
    setDeletingListing(true);

    try
    {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/listings/${listing.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
        }
      );

      if (response.ok)
      {
        router.replace("/");
      } else
      {
        const error = await response.json();
        Alert.alert(
          "Error",
          error.message || "Failed to delete listing. Please try again."
        );
        setDeletingListing(false);
      }
    } catch (error)
    {
      console.error("Error deleting listing:", error);
      Alert.alert("Error", "Failed to delete listing. Please try again.");
      setDeletingListing(false);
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
        <FlatList
          ref={flatListRef}
          data={listing.photoUrls.length > 0 ? listing.photoUrls : [null]}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setCurrentImageIndex(index);
          }}
          scrollEventThrottle={16}
          keyExtractor={(item, index) => `image-${index}`}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                if (item)
                {
                  setModalImageIndex(currentImageIndex);
                  setModalVisible(true);
                }
              }}
              style={{ width: SCREEN_WIDTH, height: 300 }}
            >
              <Image
                source={item ? { uri: item } : require("../../assets/images/icon.png")}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            </Pressable>
          )}
        />

        {listing.photoUrls.length > 1 && (
          <View
            style={{
              position: "absolute",
              bottom: 16,
              left: 0,
              right: 0,
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
            }}
          >
            {listing.photoUrls.map((_, index) => (
              <View
                key={index}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: currentImageIndex === index ? "#fff" : "rgba(255, 255, 255, 0.5)",
                }}
              />
            ))}
          </View>
        )}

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

        <LinearGradient
          colors={["#8B5CF6", "#EC4899"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            position: "absolute",
            top: 50,
            right: 20,
            width: 40,
            height: 40,
            borderRadius: 20,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Pressable
            onPress={() => startChatBot()}
            style={{
              width: "100%",
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 20,
              backgroundColor: "transparent",
            }}
          >
            <Ionicons name="sparkles-outline" size={24} color="#FFF" />
          </Pressable>
        </LinearGradient>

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
            {listing.categoryPathText || listing.categoryPath}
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
                <ThemedText type="defaultSemiBold">
                  {owner.displayName}
                </ThemedText>
                <ThemedText style={{ color: "#6b6b6b", fontSize: 14 }}>
                  {owner.city || "Location not specified"}
                </ThemedText>
              </View>
            </View>
          )}

          {listing.description && (
            <View style={{ marginBottom: 20 }}>
              <ThemedText type="subtitle" style={{ marginBottom: 8 }}>
                About this item
              </ThemedText>
              <ThemedText style={{ fontSize: 16 }}>
                {listing.description}
              </ThemedText>
            </View>
          )}

          <View style={{ marginBottom: 20 }}>
            <ThemedText type="subtitle" style={{ marginBottom: 12 }}>
              Condition
            </ThemedText>
            <View
              style={{
                alignSelf: "flex-start",
                backgroundColor: "#10b981",
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 12,
              }}
            >
              <ThemedText style={{ color: "#ffffff", fontSize: 16, fontWeight: "700" }}>
                {listing.condition}
              </ThemedText>
            </View>
          </View>

          {listing.attributesText && Object.keys(listing.attributesText).length > 0 && (
            <View style={{ marginBottom: 20 }}>
              <ThemedText type="subtitle" style={{ marginBottom: 12 }}>
                Product details
              </ThemedText>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                {Object.entries(listing.attributesText).map(([key, value]) => (
                  <View
                    key={key}
                    style={{
                      width: "48%",
                      backgroundColor: "#2c2c2c",
                      padding: 10,
                      borderRadius: 8,
                    }}
                  >
                    <ThemedText style={{ color: "#9ca3af", fontSize: 12, marginBottom: 2 }}>
                      {key}
                    </ThemedText>
                    <ThemedText style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}>
                      {value}
                    </ThemedText>
                  </View>
                ))}
              </View>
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
            <ThemedText type="defaultSemiBold" style={{ marginBottom: 6, color: "#000" }}>
              Safety first
            </ThemedText>
            <ThemedText style={{ color: "#000" }}>
              Meet in a public place and trust your instincts. Never share
              personal information until you meet in person.
            </ThemedText>
          </View>

          {!isOwner && (
            <>
              {/* Show alert if item already has an accepted claim by someone else */}
              {hasAcceptedClaim && !claimAccepted && (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "#fbbf24",
                    backgroundColor: "#fef3c7",
                    padding: 12,
                    borderRadius: 10,
                    marginBottom: 16
                  }}
                >
                  <ThemedText type="defaultSemiBold" style={{ marginBottom: 6, color: "#000" }}>
                    Item Already Claimed
                  </ThemedText>
                  <ThemedText style={{ color: "#000" }}>
                    This item has already been claimed by another user. You can still message the owner to check if they have similar items available.
                  </ThemedText>
                </View>
              )}

              <ThemedButton
                buttonType="primary"
                title={"Message owner"}
                onPress={startChat}
                style={{ marginBottom: 12 }}
              />

              {!hasAcceptedClaim && totalClaimCount > 0 && (
                <ThemedText style={{ marginBottom: 8, fontSize: 14, color: "#6b7280", textAlign: "center" }}>
                  {totalClaimCount} {totalClaimCount === 1 ? "person has" : "people have"} requested this item
                </ThemedText>
              )}

              {/* Only show claim button if no one else has been accepted */}
              {!hasAcceptedClaim && (
                <>
                  <ThemedButton
                    buttonType="primary"
                    title={
                      claimAccepted
                        ? "Claim Accepted ✓"
                        : alreadyClaimed
                          ? "Claim Request Sent"
                          : claimingProduct
                            ? "Claiming..."
                            : "Claim product"
                    }
                    onPress={handleClaimProduct}
                    disabled={claimingProduct || alreadyClaimed || claimAccepted}
                    style={{ marginBottom: 12 }}
                  />

                  {alreadyClaimed && !claimAccepted && (
                    <ThemedButton
                      buttonType="primary"
                      title={cancellingClaim ? "Cancelling..." : "Cancel Claim Request"}
                      onPress={handleCancelClaim}
                      disabled={cancellingClaim}
                      style={{ backgroundColor: "#dc2626", marginBottom: 12 }}
                    />
                  )}
                </>
              )}
            </>
          )}

          {isOwner && (
            <>
              {/* Claims Management Section */}
              {loadingClaims ? (
                <ThemedView style={{ padding: 16, marginBottom: 12 }}>
                  <ThemedText>Loading claims...</ThemedText>
                </ThemedView>
              ) : claims.length > 0 ? (
                <ThemedView style={{ marginBottom: 12 }}>
                  <ThemedText style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}>
                    Pending Claims ({claims.length})
                  </ThemedText>
                  {claims.map((claim: any) => (
                    <ThemedView
                      key={claim.id}
                      style={{
                        padding: 16,
                        borderRadius: 8,
                        marginBottom: 8,
                        borderWidth: 1,
                        borderColor: "#ddd",
                      }}
                    >
                      <ThemedText style={{ marginBottom: 4, fontSize: 16, fontWeight: "600" }}>
                        {claim.claimer?.displayName || "Unknown User"}
                      </ThemedText>
                      {claim.claimer && (
                        <ThemedText style={{ marginBottom: 8, fontSize: 14, opacity: 0.8 }}>
                          ⭐ {claim.claimer.ratingAvg?.toFixed(1) || "No rating"} ({claim.claimer.ratingCount || 0} reviews)
                        </ThemedText>
                      )}
                      <ThemedText style={{ marginBottom: 8, fontSize: 14, opacity: 0.8 }}>
                        Requested: {new Date(claim.created_at).toLocaleString()}
                      </ThemedText>
                      <ThemedButton
                        buttonType="primary"
                        title={acceptingClaimId === claim.id ? "Accepting..." : "Accept Claim"}
                        onPress={() => handleAcceptClaim(claim.id)}
                        disabled={acceptingClaimId !== null}
                      />
                    </ThemedView>
                  ))}
                </ThemedView>
              ) : (
                <ThemedView style={{ padding: 16, marginBottom: 12 }}>
                  <ThemedText style={{ textAlign: "center", opacity: 0.6 }}>
                    No pending claims yet
                  </ThemedText>
                </ThemedView>
              )}

              {/* Accepted Claim Section */}
              {acceptedClaim && (
                <ThemedView style={{ marginBottom: 12 }}>
                  <ThemedText style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}>
                    Accepted Claimer
                  </ThemedText>
                  <ThemedView
                    style={{
                      padding: 16,
                      borderRadius: 8,
                      marginBottom: 8,
                      borderWidth: 1,
                      borderColor: "#10B981",
                      backgroundColor: "#F0FDF4",
                    }}
                  >
                    <ThemedText style={{ marginBottom: 4, fontSize: 16, fontWeight: "600", color: "#000" }}>
                      {acceptedClaim.claimer?.displayName || "Unknown User"}
                    </ThemedText>
                    {acceptedClaim.claimer && (
                      <ThemedText style={{ marginBottom: 8, fontSize: 14, color: "#000" }}>
                        ⭐ {acceptedClaim.claimer.ratingAvg?.toFixed(1) || "No rating"} ({acceptedClaim.claimer.ratingCount || 0} reviews)
                      </ThemedText>
                    )}
                    <ThemedText style={{ marginBottom: 12, fontSize: 14, color: "#000" }}>
                      Accepted: {new Date(acceptedClaim.updated_at).toLocaleString()}
                    </ThemedText>
                    <ThemedButton
                      buttonType="primary"
                      title="Message Claimer"
                      onPress={() =>
                        startChatWithClaimer(
                          acceptedClaim.claimer_id,
                          acceptedClaim.claimer?.displayName || "User",
                          acceptedClaim.claimer?.photoUrl || ""
                        )
                      }
                    />
                  </ThemedView>
                </ThemedView>
              )}

              {/* Owner actions */}
              <ThemedButton
                buttonType="primary"
                title="Edit listing"
                onPress={() => router.push(`/listing/${listing.id}/edit` as any)}
                style={{ marginBottom: 12 }}
              />
            </>
          )}

          {isOwner && (
            <>
              <ThemedButton
                buttonType="primary"
                title={"Message owner"}
                onPress={startChat}
                style={{ marginBottom: 12 }}
                disabled={isOwner} />
              <ThemedButton
                buttonType="primary"
                title={alreadyClaimed
                  ? "Already claimed"
                  : claimingProduct
                    ? "Claiming..."
                    : "Claim product"}
                onPress={handleClaimProduct}
                disabled={claimingProduct || alreadyClaimed || isOwner}
                style={{ marginBottom: isOwner ? 12 : 0 }} /></>
          )}

          {isOwner && (
            <ThemedButton
              buttonType="primary"
              title={deletingListing ? "Deleting..." : "Delete listing"}
              onPress={handleDeleteListing}
              disabled={deletingListing}
              style={{ backgroundColor: "#dc2626" }}
            />
          )}

        </ThemedView>
      </Animated.ScrollView>

      {/* Image Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <Pressable
            style={styles.modalCloseButton}
            onPress={() => setModalVisible(false)}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </Pressable>

          <View style={styles.modalContent}>
            <Image
              source={{ uri: listing.photoUrls[modalImageIndex] }}
              style={styles.modalImage}
              contentFit="contain"
            />

            {listing.photoUrls.length > 1 && (
              <View style={styles.modalBottomControls}>
                <Pressable
                  style={[styles.modalNavButton, modalImageIndex === 0 && styles.modalNavButtonDisabled]}
                  onPress={() => modalImageIndex > 0 && setModalImageIndex(modalImageIndex - 1)}
                  disabled={modalImageIndex === 0}
                >
                  <Ionicons name="chevron-back" size={28} color={modalImageIndex === 0 ? "#666" : "#fff"} />
                </Pressable>

                <View style={styles.modalPageIndicator}>
                  <ThemedText style={{ color: "#fff", fontSize: 16 }}>
                    {modalImageIndex + 1} / {listing.photoUrls.length}
                  </ThemedText>
                </View>

                <Pressable
                  style={[styles.modalNavButton, modalImageIndex === listing.photoUrls.length - 1 && styles.modalNavButtonDisabled]}
                  onPress={() => modalImageIndex < listing.photoUrls.length - 1 && setModalImageIndex(modalImageIndex + 1)}
                  disabled={modalImageIndex === listing.photoUrls.length - 1}
                >
                  <Ionicons name="chevron-forward" size={28} color={modalImageIndex === listing.photoUrls.length - 1 ? "#666" : "#fff"} />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteConfirmVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteConfirmVisible(false)}
      >
        <View style={styles.deleteModalContainer}>
          <ThemedView style={styles.deleteModalContent}>
            <ThemedText type="title" style={{ marginBottom: 16 }}>
              Delete Listing
            </ThemedText>
            <ThemedText style={{ marginBottom: 24, textAlign: "center" }}>
              Are you sure you want to delete this listing? This action cannot be undone.
            </ThemedText>
            <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
              <ThemedButton
                buttonType="clear"
                title="Cancel"
                onPress={() => setDeleteConfirmVisible(false)}
                style={{ flex: 1 }}
              />
              <ThemedButton
                buttonType="primary"
                title="Delete"
                onPress={confirmDelete}
                style={{ flex: 1, backgroundColor: "#dc2626" }}
              />
            </View>
          </ThemedView>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCloseButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 100,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  modalImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
  },
  modalBottomControls: {
    position: "absolute",
    bottom: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  modalNavButton: {
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 25,
  },
  modalNavButtonDisabled: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  modalPageIndicator: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  deleteModalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  deleteModalContent: {
    width: "100%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
  },
});
