import React from "react";
import { ScrollView, ActivityIndicator, View, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import { Card } from "./components/home/card";
import { SearchBar } from "./components/home/search-bar";
import { FilterChipRow } from "./components/home/filter-chip-row";
import { useLocation } from "./hooks/use-location";
import { getDistance, getTimeAgo } from "./utils/location";
import { useSearchState } from "./hooks/use-search-state";
import Header from "./components/header";

export default function SearchResults() {
  const { query } = useLocalSearchParams<{ query?: string }>();
  const router = useRouter();
  const { location: userLocation } = useLocation();
  const [selectedFilter, setSelectedFilter] = React.useState<string>("all");
  const { listings, loading, error } = useSearchState(query, selectedFilter);

  const filterOptions = [
    { id: "all", title: "All", icon: "🏠", value: "all" },
    { id: "el", title: "Electronics", icon: "📱", value: "electronics" },
    { id: "fr", title: "Furniture", icon: "🪑", value: "furniture" },
    { id: "aa", title: "Clothing", icon: "👕", value: "clothing" },
  ];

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
          items={filterOptions}
          selectedId={selectedFilter}
          onSelect={(id) => setSelectedFilter(id)}
        />

        <ThemedView style={{ marginTop: 12 }}>
          <ThemedText type="subtitle" style={{ marginBottom: 12 }}>
            {query ? `Results for "${query}"` : "Free items near you"}
          </ThemedText>
          {loading ? (
            <ActivityIndicator size="large" />
          ) : error ? (
            <ThemedText style={{ color: "red" }}>{error}</ThemedText>
          ) : listings && listings.length > 0 ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                marginHorizontal: Platform.OS === "web" ? -6 : 0,
              }}
            >
              {listings.map((listing) => (
                <Card
                  key={listing.id}
                  image={
                    listing.photoUrls.length > 0
                      ? { uri: listing.photoUrls[0] }
                      : require("../assets/images/icon.png")
                  }
                  title={listing.title}
                  distance={getDistance(listing.publicCenter, userLocation)}
                  timeAgo={getTimeAgo(listing.createdAt)}
                  favorite={false}
                  onPress={() => {
                    router.push({
                      pathname: `/listing/${listing.id}` as any,
                      params: {
                        listingData: JSON.stringify(listing),
                      },
                    });
                  }}
                  onFavoritePress={(next: boolean) =>
                    console.log("favorite now", listing.id, next)
                  }
                  style={{
                    // 4 columns on web (~24% each), keep 2 columns on mobile
                    width: Platform.OS === "web" ? "24%" : "48%",
                    minWidth: Platform.OS === "web" ? "24%" : "48%",
                    maxWidth: Platform.OS === "web" ? "24%" : "48%",
                  }}
                />
              ))}
            </View>
          ) : (
            <ThemedText style={{ textAlign: "center" }}>
              No items found. Try adjusting your search or filters.
            </ThemedText>
          )}
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
