import React, { useState } from "react";
import { StyleSheet, View, TextInput, Pressable, Platform, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ThemedText } from "../themed-text";
import { ThemedView } from "../themed-view";

type SearchBarProps = {
  onSearchResults?: (results: any[]) => void;
  disableNavigation?: boolean;
  messaging: boolean;
};

export function SearchBar({
  onSearchResults,
  disableNavigation,
  messaging
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    if (!query.trim()) return;
    if (messaging) {
      router.push(`/messages?query=${encodeURIComponent(query.trim())}`); 
    } else {
      router.push(`/search-results?query=${encodeURIComponent(query.trim())}`);
    }
  };

  const clearSearch = () => {
    setQuery('');
    onSearchResults?.([]);
  };

  return (
    <ThemedView
      lightColor="transparent"
      darkColor="transparent"
      style={styles.container}
    >
      <View style={styles.inner}>
        <ThemedText style={styles.icon}>🔍</ThemedText>
        <TextInput
            style={
              Platform.OS === "web"
                ? [
                    styles.input,
                    { flex: 1 },
                    {
                      outlineStyle: "none",
                      outlineWidth: 0,
                      outlineColor: "transparent",
                      boxShadow: "none",
                    } as any,
                  ]
                : [styles.input, { flex: 1 }]
            }
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
            placeholder="Start your search"
            placeholderTextColor="#9aa2a6"
            accessible
            accessibilityLabel="Search"
            editable={true}
            pointerEvents="auto"
          />
        {loading ? (
          <ActivityIndicator size="small" style={styles.loadingIndicator} />
        ) : query.length > 0 ? (
          <Pressable
            onPress={clearSearch}
            style={styles.clearButton}
            hitSlop={8}
          >
            <ThemedText style={styles.clearText}>✕</ThemedText>
          </Pressable>
        ) : null}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 30,
    paddingHorizontal: 12,
    height: 44,
    width: "100%",
    backgroundColor: "lightgray",
  },
  icon: {
    marginRight: 8,
    fontSize: 18,
    color: "#000",
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 6,
    color: "#000",
  },
  loadingIndicator: {
    marginLeft: 8,
  },
  clearButton: {
    marginLeft: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  clearText: {
    fontSize: 14,
    color: "#222",
  },
});

export default SearchBar;