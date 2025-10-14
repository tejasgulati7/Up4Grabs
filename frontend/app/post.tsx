import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { ScrollView } from "react-native";
import ItemDetailsRow from "./components/posting/item-details-row";
import { useState } from "react";
import UploadPhotoRow from "./components/posting/upload-photo-row";

export default function Post() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header title="Create Post" />
        <ThemedView
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ThemedText type="title">Create Post</ThemedText>
          <ThemedText type="default">Compose a new listing here.</ThemedText>
        </ThemedView>

        <ThemedView
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ItemDetailsRow
            label="Title"
            placeholder="e.g., Wooden Chair"
            value={title}
            onChangeText={setTitle}
          />
          <ItemDetailsRow
            label="Description"
            placeholder="e.g., Wooden Chair"
            value={description}
            multiline={true}
            onChangeText={setDescription}
          />
        </ThemedView>

      </ScrollView>
      <ThemedView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <UploadPhotoRow />
    </ThemedView>

    </ThemedView>
    
  );
}
