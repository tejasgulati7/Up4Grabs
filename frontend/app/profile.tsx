import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { ScrollView } from "react-native";

export default function Profile() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header title="Profile" />
        <ThemedView
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ThemedText type="title">Profile</ThemedText>
          <ThemedText type="default">Your profile and settings.</ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
