import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";

export default function Profile() {
  return (
    <ThemedView
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
    >
      <ThemedText type="title">Profile</ThemedText>
      <ThemedText type="default">Your profile and settings.</ThemedText>
    </ThemedView>
  );
}
