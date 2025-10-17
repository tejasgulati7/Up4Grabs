import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView } from "react-native";
import ItemDetailsRow from "../components/posting/item-details-row";
import { useState } from "react";
import UploadPhotoRow from "../components/posting/upload-photo-row";
import { useRouter } from "expo-router";
import ThemedButton from "../components/themed-button";
import ThemedText from "../components/themed-text";
import { useLocalSearchParams } from "expo-router";
import { decode } from "base64-arraybuffer";

export default function PostTwo() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [condition, setCondition] = useState('');
    const [pickup, setPickup] = useState('');
    const [location, setLocation] = useState('');
    const router = useRouter();

    const params = useLocalSearchParams();
    let images: string[] = [];
    let base64s: string[] = [];
    if (typeof params.images === "string") {
        images = JSON.parse(params.images);
      }

    if (typeof params.base64 === "string") {
        base64s = JSON.parse(params.base64);
    }

    const createPosting = async () => {
        const { data, error } = await supabase
        .storage
        .from('avatars')
        .upload('public/avatar1.png', decode('base64FileData'), {
            contentType: 'image/png'
        })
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
          <ItemDetailsRow
            label="Category"
            placeholder="e.g. Furniture"
            value={category}
            onChangeText={setCategory}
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
            label="Pickup Location"
            placeholder="e.g. Toronto, ON"
            value={location}
            onChangeText={setLocation}
          />
        </ThemedView>

        <ThemedButton
            title="Post Item"
            buttonType="primary"
            onPress={() => router.push("/post/post-screen-three")}
          />

        <ThemedText style={{ fontSize: 14, color: "#6b6b6b", textAlign: "center"}} type="default">By posting, you agree to our community guidelines</ThemedText>



      </ScrollView>


    </ThemedView>
    
  );
}
