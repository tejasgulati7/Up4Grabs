import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";

export default function Post() {
  return (
    <ThemedView
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
    >
      <ThemedText type="title">Create Post</ThemedText>
      <ThemedText type="default">Compose a new listing here.</ThemedText>
    </ThemedView>
  );
}
