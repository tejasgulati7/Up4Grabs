import React from "react";
import { StyleSheet, View, TextInput, Pressable } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

type SearchBarProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onClear?: () => void;
};

export function SearchBar({
  placeholder = "Start your search",
  value,
  onChangeText,
  onClear,
}: SearchBarProps) {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.inner}>
        <ThemedText style={styles.icon}>🔍</ThemedText>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9aa2a6"
          style={styles.input}
          accessible
          accessibilityLabel="Search"
        />
        {value ? (
          <Pressable onPress={onClear} style={styles.clearButton} hitSlop={8}>
            <ThemedText style={styles.clearText}>✕</ThemedText>
          </Pressable>
        ) : null}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f3f4",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  icon: {
    marginRight: 8,
    fontSize: 18,
    color: "#6b6b6b",
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 6,
    color: "#000",
  },
  clearButton: {
    marginLeft: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  clearText: {
    fontSize: 14,
  },
});

export default SearchBar;
