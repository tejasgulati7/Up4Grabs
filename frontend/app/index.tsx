import { Card } from "./components/home/card";
import { HorizontalCard } from "./components/home/horizontal-card";
import { ThemedButton } from "./components/themed-button";
import { ThemedText } from "./components/themed-text";
import { ScrollView } from "react-native";
import { ThemedView } from "./components/themed-view";
import SearchBar from "./components/home/search-bar";
import { FilterChipRow } from "./components/home/filter-chip-row";
import { useState } from "react";
import Header from "./components/header";
import { useRouter } from "expo-router";

import React from "react";
export default function Index() {
  const [selectedFilter, setSelectedFilter] = useState<string | undefined>(
    "all"
  );
  const router = useRouter();
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 15,
        }}
      >
        <Header
          title="Up4Grabs"
          icon="+"
          onIconPress={() => router.push("/post")}
        />
        <SearchBar />

        <FilterChipRow
          items={[
            { id: "all", title: "All", icon: "🏠" },
            { id: "furniture", title: "Furniture", icon: "🪑" },
            { id: "electronics", title: "Electronics", icon: "📱" },
            { id: "clothing", title: "Clothing", icon: "👕" },
          ]}
          selectedId={selectedFilter}
          onSelect={(id) =>
            setSelectedFilter((prev) => (prev === id ? undefined : id))
          }
        />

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

        <ThemedView style={{ gap: 12, marginTop: 24 }}>
          <ThemedText type="subtitle">Horizontal Card Example</ThemedText>
          <HorizontalCard
            image={require("../assets/images/icon.png")}
            title="Collection of Sci-Fi Books"
            location="Northern Liberties, Philadelphia"
            timeAgo="6 hours ago"
            favorite={false}
            posterImage={require("../assets/images/icon.png")}
            posterName="Alex R."
            posterRating="4.8"
            onPress={() => console.log("card pressed")}
            onFavoritePress={(next) => console.log("favorite now", next)}
          />
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
