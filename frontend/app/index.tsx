import { Card } from "./components/home/card";
import { ThemedButton } from "./components/themed-button";
import { ThemedText } from "./components/themed-text";
import { ScrollView } from "react-native";
import { ThemedView } from "./components/themed-view";
import SearchBar from "./components/home/search-bar";
export default function Index() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 24,
        }}
      >
        <SearchBar />

        <ThemedView style={{ gap: 12 }}>
          <ThemedText type="subtitle">Button Examples</ThemedText>

          <ThemedText type="defaultSemiBold">Primary Button (Red)</ThemedText>
          <ThemedButton
            buttonType="primary"
            onPress={() => console.log("Primary pressed")}
          />

          <ThemedText type="defaultSemiBold">Other icons</ThemedText>
          <ThemedView style={{ flexDirection: "row", gap: 12 }}>
            <ThemedButton
              buttonType="circular"
              icon="+"
              onPress={() => console.log("Add pressed")}
            />
            <ThemedButton
              buttonType="favorite"
              favorite={false}
              onFavoriteChange={(fav) => console.log("Favorite:", fav)}
            />
          </ThemedView>

          <ThemedText type="defaultSemiBold">Disabled Button</ThemedText>
          <ThemedButton
            title="Disabled Button"
            disabled={true}
            onPress={() => console.log("This won't fire")}
          />

          <ThemedText type="defaultSemiBold">Loading Button</ThemedText>
          <ThemedButton
            title="Loading..."
            loading={true}
            onPress={() => console.log("This won't fire")}
          />
        </ThemedView>

        <ThemedView style={{ gap: 12, marginTop: 24 }}>
          <ThemedText type="subtitle">Card Example</ThemedText>
          <Card
            image={require("../assets/images/icon.png")}
            title="iPhone 12 with Case"
            distance="1.2 miles away"
            timeAgo="4 hours ago"
            favorite={false}
            onPress={() => console.log("card pressed")}
            onFavoritePress={(next) => console.log("favorite now", next)}
          />
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
