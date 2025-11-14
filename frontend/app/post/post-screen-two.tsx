import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView, StyleSheet, View } from "react-native";
import ItemDetailsRow from "../components/posting/item-details-row";
import { useState } from "react";
import UploadPhotoRow from "../components/posting/upload-photo-row";
import Dropdown from "../components/posting/item-drop-down";
import { useRouter, useLocalSearchParams } from "expo-router";
import ThemedButton from "../components/themed-button";
import ThemedText from "../components/themed-text";
import { useAuth } from "@/lib/auth-context";
import { CheckCircle } from "lucide-react-native";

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
  const [condition, setCondition] = useState(autofillData?.condition || "");
  const [pickup, setPickup] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [postalCodeError, setPostalCodeError] = useState<string | null>(null);
  const [urls, setUrls] = useState<string[]>(initialUrls);

  // Location is now obtained from postal code via geocoder API when posting

  const createPosting = async () => {
    // Clear any previous postal code error
    setPostalCodeError(null);

    // Get location from postal code using geocoder API
    let lat: number | null = null;
    let lng: number | null = null;

    if (postalCode.trim()) {
      try {
        const geoRes = await fetch(
          `https://geocoder.ca/?locate=${encodeURIComponent(postalCode)}&json=1`
        );
        const geoJson = await geoRes.json();

        // Check if geocoder returned an error
        if (geoJson?.error) {
          setPostalCodeError("Postal code is invalid");
          return;
        }

        const latStr = geoJson?.latt;
        const lngStr = geoJson?.longt;
        const parsedLat = typeof latStr === "string" ? parseFloat(latStr) : NaN;
        const parsedLng = typeof lngStr === "string" ? parseFloat(lngStr) : NaN;

        if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) {
          lat = parsedLat;
          lng = parsedLng;
        } else {
          console.error("Could not resolve postal code to coordinates");
          setPostalCodeError("Postal code is invalid");
          return;
        }
      } catch (error) {
        console.error("Error fetching geocoder data:", error);
        setPostalCodeError("Failed to verify postal code. Please try again.");
        return;
      }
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
      attributes: autofillData?.attributes || {},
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
          {/* <ItemDetailsRow
            label="Category"
            placeholder="e.g. Furniture"
            value={category}
            onChangeText={setCategory}
          /> */}
          <Dropdown
            label="Category"
            value={category}
            onChange={setCategory}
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
          <ItemDetailsRow
            label="Postal Code"
            placeholder="e.g. M5V 3L9"
            value={postalCode}
            onChangeText={setPostalCode}
          />
        </ThemedView>

        {postalCodeError && (
          <ThemedText
            style={{
              fontSize: 14,
              color: "#B00020",
              textAlign: "center",
              marginTop: 10,
            }}
          >
            {postalCodeError}
          </ThemedText>
        )}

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
