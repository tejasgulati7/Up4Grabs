import React, { useEffect, useState } from "react";
import { StyleSheet, View, TextInput, Pressable, Platform } from "react-native";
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
  const [text, setText] = useState<string>(value ?? "");

  // Set state to match value prop if it changes
  useEffect(() => {
    if (typeof value === "string") setText(value);
  }, [value]);

  function handleChange(t: string) {
    onChangeText?.(t);
    setText(t);
  }

  function handleClear() {
    onClear?.();
    if (typeof value === "string" && onChangeText) {
      onChangeText("");
    } else {
      setText("");
    }
  }

  return (
    <ThemedView
      lightColor="transparent"
      darkColor="transparent"
      style={styles.container}
    >
      <View style={styles.inner}>
        <ThemedText style={styles.icon}>🔍</ThemedText>
        <TextInput
          value={text}
          onChangeText={handleChange}
          placeholder={placeholder}
          placeholderTextColor="#9aa2a6"
          style={
            Platform.OS === "web"
              ? ([
                  styles.input,
                  {
                    outlineStyle: "none",
                    outlineWidth: 0,
                    outlineColor: "transparent",
                    boxShadow: "none",
                  },
                ] as any)
              : styles.input
          }
          accessible
          accessibilityLabel="Search"
        />
        {text.length > 0 ? (
          <Pressable
            onPress={handleClear}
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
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
