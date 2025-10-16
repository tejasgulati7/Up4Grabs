import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { ScrollView } from "react-native";

export default function Messages() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header title="Messages" />
        <ThemedView
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ThemedText type="title">Messages</ThemedText>
          <ThemedText type="default">
            Your conversations will appear here.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
