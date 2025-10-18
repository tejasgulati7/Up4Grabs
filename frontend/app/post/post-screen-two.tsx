import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView } from "react-native";
import ItemDetailsRow from "../components/posting/item-details-row";
import { useState, useEffect } from "react";
import UploadPhotoRow from "../components/posting/upload-photo-row";
import Dropdown from "../components/posting/item-drop-down";
import { useRouter } from "expo-router";
import ThemedButton from "../components/themed-button";
import ThemedText from "../components/themed-text";
import { useLocalSearchParams } from "expo-router";
import { decode } from "base64-arraybuffer";
import { supabase } from "../../lib/supabase";
import * as Location from "expo-location";
import { useAuth } from "@/lib/auth-context";

export default function PostTwo() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [condition, setCondition] = useState('');
    const [pickup, setPickup] = useState('');
    const [userLocation, setUserLocation] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);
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

    useEffect(() => {
        const getLocation = async () => {
          try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
              console.log("Location permission denied");
              return;
            }
    
            const location = await Location.getCurrentPositionAsync({});
            setUserLocation({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });
          } catch (error) {
            console.error("Error getting location:", error);
          }
        };
    
        getLocation();
      }, []);

    const createPosting = async () => {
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
            publicCenter: userLocation ? {
                lat: userLocation.latitude,
                lng: userLocation.longitude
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

        <ThemedView style={{ flex: 1 }}>
          <UploadPhotoRow 
          images={images}/>
        </ThemedView>

        <ThemedView
          style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12}}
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
        </ThemedView>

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
