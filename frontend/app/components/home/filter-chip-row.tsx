import React from "react";
import { StyleSheet, ScrollView } from "react-native";
import FilterChip from "./filter-chip";
import { ThemedView } from "../themed-view";

type Item = { id: string; title: string; icon?: string };

type Props = {
  items?: Item[];
  selectedId?: string;
  onSelect?: (id: string) => void;
};

export function FilterChipRow({ items = [], selectedId, onSelect }: Props) {
  return (
    <ThemedView style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((it) => (
          <FilterChip
            key={it.id}
            title={it.title}
            icon={it.icon}
            selected={selectedId === it.id}
            onPress={() => onSelect?.(it.id)}
          />
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  scrollContent: {
    gap: 12,
    paddingHorizontal: 4,
    alignItems: "center",
  },
});

export default FilterChipRow;
