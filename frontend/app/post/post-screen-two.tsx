import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView } from "react-native";
import ItemDetailsRow from "../components/posting/item-details-row";
import { useState } from "react";
import UploadPhotoRow from "../components/posting/upload-photo-row";
import Dropdown from "../components/posting/item-drop-down";
import { useRouter } from "expo-router";
import ThemedButton from "../components/themed-button";
import ThemedText from "../components/themed-text";
import { useLocalSearchParams } from "expo-router";
import { decode } from "base64-arraybuffer";
import { supabase } from "../../lib/supabase";
import { useAuth } from "@/lib/auth-context";

export default function PostTwo() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [condition, setCondition] = useState('');
    const [pickup, setPickup] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [postalCodeError, setPostalCodeError] = useState<string | null>(null);
    const router = useRouter();
    const { auth } = useAuth();

    const params = useLocalSearchParams();
    let images: string[] = [];
    let base64s: string[] = [];
    if (typeof params.images === "string") {
        images = JSON.parse(params.images);
      }

    if (typeof params.base64 === "string") {
        base64s = JSON.parse(params.base64);
    }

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

        let urls: string[] = [];
        for (let i = 0; i < base64s.length; i++) {
            const base64 = base64s[i];
            const buffer = decode(base64);

            const file = `uploads/${Date.now()}_${i}.png`;

            const { data, error } = await supabase
            .storage
            .from('listing-images')
            .upload(file, buffer, {
                contentType: 'image/png'
            })

            if (error) {
                console.log("Image upload error to supabase");
            }

            if (data) {
                const { data: publicUrl } = supabase
                .storage
                .from('listing-images')
                .getPublicUrl(data.path);
                if (publicUrl) {
                    urls.push(publicUrl.publicUrl);
                }

            }
        }

          

          const body = {
            title: title.trim(),
            description: description.trim(),
            status: "available",
            publicCenter: (lat !== null && lng !== null) ? {
                lat: lat,
                lng: lng
            } : null,
            categoryPath: category,
            attributes: {},
            condition: condition,
            photoUrls: [],
            expiresAt: null
          }
          try {
            const res = await fetch(
                "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/listings",
                {
                    method: "POST",
                    headers: {
                    Authorization: `Bearer ${auth.accessToken}`
                    },
                    body: JSON.stringify(body),
                }
              );
    
              if (!res.ok) {
                const text = await res.text();
                throw new Error(`Posting item failed: ${res.status} ${text}`);
              }
          } catch (error) {
            console.error('Post item', error);
            throw error;
          }
          

          router.push("/post/post-screen-three")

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
          title="Item Details"
          post={true}
          icon="←"
          onIconPress={() => router.push("/post/post-screen-one")}

        />

        <ThemedView>
          <UploadPhotoRow 
          images={images}/>
        </ThemedView>

        <ThemedView
          style={{ alignItems: "center", gap: 12}}
        >
          <ItemDetailsRow
            label="Title"
            placeholder="e.g., Wooden Chair"
            value={title}
            onChangeText={setTitle}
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
          />
          <ItemDetailsRow
            label="Condition"
            placeholder="e.g. Good"
            value={condition}
            onChangeText={setCondition}
          />
          <ItemDetailsRow
            label="Description"
            placeholder="e.g. Wooden Chair"
            value={description}
            multiline={true}
            onChangeText={setDescription}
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
          <ThemedText style={{ fontSize: 14, color: "#B00020", textAlign: "center", marginTop: 10 }}>
            {postalCodeError}
          </ThemedText>
        )}

        <ThemedButton
            title="Post Item"
            buttonType="primary"
            onPress={() => createPosting()}
          />

        <ThemedText style={{ fontSize: 14, color: "#6b6b6b", textAlign: "center"}} type="default">By posting, you agree to our community guidelines</ThemedText>



      </ScrollView>


    </ThemedView>
    
  );
}
