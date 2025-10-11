import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";

export default function Messages() {
  return (
    <ThemedView
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
    >
      <ThemedText type="title">Messages</ThemedText>
      <ThemedText type="default">
        Your conversations will appear here.
      </ThemedText>
    </ThemedView>
  );
}
