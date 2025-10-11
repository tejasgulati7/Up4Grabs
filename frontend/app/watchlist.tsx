import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";

export default function Watchlist() {
  return (
    <ThemedView
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
    >
      <ThemedText type="title">Watchlist</ThemedText>
      <ThemedText type="default">Your saved items will appear here.</ThemedText>
    </ThemedView>
  );
}
