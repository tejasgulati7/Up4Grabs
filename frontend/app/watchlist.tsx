import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { ScrollView } from "react-native";

export default function Watchlist() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header title="Watchlist" subtitle="Watching 1 categories • 1 items" />
        <ThemedView style={{ flex: 1, padding: 20 }}>
          <ThemedText type="default">
            Your saved items will appear here.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
