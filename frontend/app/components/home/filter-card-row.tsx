import React from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import FilterCard from "./filter-card";
import { ThemedView } from "../themed-view";

type Item = { id: string; title: string; icon?: string };

type Props = {
  items?: Item[];
  selectedId?: string;
  onSelect?: (id: string) => void;
};

export function FilterCardRow({ items = [], selectedId, onSelect }: Props) {
  return (
    <ThemedView style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((it) => (
          <FilterCard
            key={it.id}
            title={it.title}
            icon={it.icon}
            selected={selectedId === it.id}
            onPress={() => onSelect?.(it.id)}
            style={styles.card}
          />
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: 8,
  },
  scrollContent: {
    gap: 12,
    paddingHorizontal: 4,
    alignItems: "center",
  },
  card: {
    marginHorizontal: 6,
  },
});

export default FilterCardRow;
