import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView, StyleSheet, View } from "react-native";
import ItemDetailsRow from "../components/posting/item-details-row";
import { useEffect, useState } from "react";
import UploadPhotoRow from "../components/posting/upload-photo-row";
import CascadingCategoryDropdown from "../components/posting/cascading-category-dropdown";
import { useRouter, useLocalSearchParams } from "expo-router";
import ThemedButton from "../components/themed-button";
import ThemedText from "../components/themed-text";
import { useAuth } from "@/lib/auth-context";
import { CheckCircle } from "lucide-react-native";
import AddressAutocomplete from "../components/posting/address-autocomplete";
import { supabase } from "@/lib/supabase";
import { getCountryFromUser } from "../utils/city-to-country";

export default function PostTwo() {
  const router = useRouter();
  const { auth } = useAuth();

  const params = useLocalSearchParams();
  let images: string[] = [];
  let initialUrls: string[] = [];
  let autofillData: any = null;

  if (typeof params.images === "string") {
    images = JSON.parse(params.images);
  }

  if (typeof params.urls === "string") {
    initialUrls = JSON.parse(params.urls);
  }

  if (typeof params.autofill === "string") {
    try {
      autofillData = JSON.parse(params.autofill);
    } catch (error) {
      console.error("Error parsing autofill data:", error);
    }
  }

  const [title, setTitle] = useState(autofillData?.title || "");
  const [description, setDescription] = useState(
    autofillData?.description || ""
  );
  const [category, setCategory] = useState(autofillData?.category || "");
  const [attributes, setAttributes] = useState<Record<string, string>>(
    autofillData?.attributes || {}
  );
  const [condition, setCondition] = useState(autofillData?.condition || "");
  const [pickup, setPickup] = useState("");
  const [address, setAddress] = useState("");
  const [locationCoords, setLocationCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [urls, setUrls] = useState<string[]>(initialUrls);
  const [userCountryCode, setUserCountryCode] = useState<string>("us");

  // Fetch user's country from their city on mount
  useEffect(() => {
    const fetchUserCountry = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const countryCode = await getCountryFromUser(user);
          setUserCountryCode(countryCode);
          console.log(
            "User country detected:",
            countryCode,
            "from city:",
            user.user_metadata?.city
          );
        }
      } catch (error) {
        console.error("Error fetching user country:", error);
        // Keep default 'us' if there's an error
      }
    };

    fetchUserCountry();
  }, []);

  const handleAddressSelect = (
    selectedAddress: string,
    lat: number,
    lon: number
  ) => {
    setAddress(selectedAddress);
    setLocationCoords({ lat, lng: lon });
    setLocationError(null);
  };

  const createPosting = async () => {
    // Get location coordinates from address selection
    let lat: number | null = null;
    let lng: number | null = null;

    if (locationCoords) {
      lat = locationCoords.lat;
      lng = locationCoords.lng;
    }

    if (!lat || !lng) {
      setLocationError("Please select a valid address from the suggestions");
      return;
    }

    const body = {
      title: title.trim(),
      description: description.trim(),
      status: "available",
      publicCenter:
        lat !== null && lng !== null
          ? {
              lat: lat,
              lng: lng,
            }
          : null,
      categoryPath: category,
      attributes: attributes,
      condition: condition,
      photoUrls: urls,
      expiresAt: null,
    };
    try {
      const res = await fetch(
        "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/listings",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
          },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Posting item failed: ${res.status} ${text}`);
      }
    } catch (error) {
      console.error("Post item", error);
      throw error;
    }

    router.push("/post/post-screen-three");
  };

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
          title="Item Details"
          post={true}
          icon="←"
          onIconPress={() => router.push("/post/post-screen-one")}
        />

        {autofillData && (
          <View style={styles.successBanner}>
            <View style={styles.successBannerContent}>
              <CheckCircle size={24} color="#16a34a" />
              <View style={styles.successTextContainer}>
                <ThemedText style={styles.successTitle}>
                  AI enhanced your listing!
                </ThemedText>
                <ThemedText style={styles.successSubtitle}>
                  We&apos;ve automatically filled in details based on your
                  photo. Feel free to edit them.
                </ThemedText>
              </View>
            </View>
          </View>
        )}

        <ThemedView>
          <UploadPhotoRow
            images={images}
            urls={urls}
            accessToken={auth.accessToken || undefined}
            onUrlsUpdate={setUrls}
          />
        </ThemedView>

        <ThemedView style={{ alignItems: "center", gap: 12 }}>
          <ItemDetailsRow
            label="Title"
            placeholder="e.g., Wooden Chair"
            value={title}
            onChangeText={setTitle}
            showAiSuggested={!!autofillData?.title}
          />
          <CascadingCategoryDropdown
            value={category}
            onChange={setCategory}
            attributes={attributes}
            onAttributesChange={setAttributes}
            showAiSuggested={!!autofillData?.category}
          />
          <ItemDetailsRow
            label="Condition"
            placeholder="e.g. Good"
            value={condition}
            onChangeText={setCondition}
            showAiSuggested={!!autofillData?.condition}
          />
          <ItemDetailsRow
            label="Description"
            placeholder="e.g. Wooden Chair"
            value={description}
            multiline={true}
            onChangeText={setDescription}
            showAiSuggested={!!autofillData?.description}
          />
          <ItemDetailsRow
            label="Pickup Instructions"
            placeholder="e.g. On the curb"
            value={pickup}
            multiline={true}
            onChangeText={setPickup}
          />
          <AddressAutocomplete
            label="Address"
            value={address}
            onAddressSelect={handleAddressSelect}
            placeholder="Enter your address"
            countryCode={userCountryCode}
            error={locationError}
          />
        </ThemedView>

        <ThemedButton
          title="Post Item"
          buttonType="primary"
          onPress={() => createPosting()}
        />

        <ThemedText
          style={{ fontSize: 14, color: "#6b6b6b", textAlign: "center" }}
          type="default"
        >
          By posting, you agree to our community guidelines
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  successBanner: {
    backgroundColor: "#dcfce7",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#86efac",
  },
  successBannerContent: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  successTextContainer: {
    flex: 1,
    gap: 4,
  },
  successTitle: {
    fontSize: 14,
    fontWeight: "400",
    color: "#15803d",
  },
  successSubtitle: {
    fontSize: 14,
    color: "#166534",
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
});
