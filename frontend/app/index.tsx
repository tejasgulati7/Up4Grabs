import { Card } from "./components/home/card";
import { HorizontalCard } from "./components/home/horizontal-card";
import { ThemedButton } from "./components/themed-button";
import { ThemedText } from "./components/themed-text";
import { ScrollView } from "react-native";
import { ThemedView } from "./components/themed-view";
import SearchBar from "./components/home/search-bar";
import { FilterChipRow } from "./components/home/filter-chip-row";
import React from "react";
import Header from "./components/header";
import { useAuth } from "../lib/auth-context";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";

import ExpandedCard from "./components/home/expanded-card";
export default function Index() {
  const [selectedFilter, setSelectedFilter] = React.useState<
    string | undefined
  >("all");
  const router = useRouter();
  const { auth } = useAuth();
  React.useEffect(() => {
    // app opens on login
    let mounted = true;
    const checkAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!session) {
          try {
            const t = setTimeout(() => router.replace("/login" as any), 0);
            return () => clearTimeout(t);
          } catch (e) {
            console.warn("router.replace failed:", e);
          }
        } else {
        }
      } catch (err) {
        console.warn("failed to get supabase session:", err);
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, []);
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 15,
        }}
      >
        {/* TODO: remove auth token display when done testing */}
        <Header
          title="Up4Grabs"
          subtitle={
            auth.accessToken
              ? `${auth.accessToken.slice(0, 8)}...${auth.accessToken.slice(
                  -8
                )}`
              : undefined
          }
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
        <ThemedView style={{ gap: 12, marginTop: 24, marginBottom: 50 }}>
          <ThemedText type="subtitle">Expanded Card Example</ThemedText>
          <ExpandedCard
            image={require("../assets/images/icon.png")}
            title="Comfortable Sofa"
            description="A very comfortable sofa in good condition. Perfect for lounging and relaxing."
            owner={{
              name: "John Doe",
              avatar: require("../assets/images/icon.png"),
              itemsShared: 5,
            }}
            location="123 Main St, Springfield"
            available="Tomorrow after 3 PM"
            posted="2 days ago"
            category="Furniture"
            condition="Good"
            distance="2.5 miles away"
          />
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
