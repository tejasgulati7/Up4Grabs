import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { ScrollView } from "react-native";

export default function Post() {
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
      </ScrollView>
    </ThemedView>
  );
}
