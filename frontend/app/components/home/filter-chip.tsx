import React from "react";
import {
  Pressable,
  StyleSheet,
  ViewStyle,
  View,
  TextStyle,
} from "react-native";
import { ThemedText } from "../themed-text";
import { useThemeColor } from "../../hooks/use-theme-color";

export type FilterChipProps = {
  title: string;
  icon?: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
};

export function FilterChip({
  title,
  icon,
  selected = false,
  onPress,
  style,
}: FilterChipProps) {
  const cardBg = useThemeColor({}, "card");
  const borderColor = useThemeColor({}, "text");
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        { backgroundColor: cardBg },
        selected
          ? { borderWidth: 2, borderColor, shadowColor: borderColor }
          : { borderWidth: 1, borderColor: "lightgray" },
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.inner as ViewStyle}>
        {icon ? <ThemedText style={styles.icon}>{icon}</ThemedText> : null}
        <ThemedText
          style={[styles.title, selected ? styles.titleSelected : {}]}
        >
          {title}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minWidth: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  } as ViewStyle,
  icon: {
    fontSize: 18,
  } as TextStyle,
  title: {
    fontSize: 14,
  } as TextStyle,
  selected: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  unselected: {},
  titleSelected: {
    fontWeight: "700",
  } as TextStyle,
});

export default FilterChip;
