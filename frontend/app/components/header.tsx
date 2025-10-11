import React from "react";
import { View, StyleSheet, type ViewStyle } from "react-native";
import useThemeColor from "../hooks/use-theme-color";
import { ThemedText } from "./themed-text";
import ThemedButton from "./themed-button";

export type HeaderProps = {
  // Has optional subtitle and button
  title: string;
  subtitle?: string;
  icon?: string;
  onIconPress?: () => void;
  style?: ViewStyle;
};

export default function Header({
  title,
  subtitle,
  icon,
  onIconPress,
  style,
}: HeaderProps) {
  const borderColor = useThemeColor(
    { light: "#e6e6e6", dark: "#1f2a33" },
    "card"
  );
  return (
    <View
      style={[
        styles.root,
        {
          // border line rendered separately to ensure it spans the full screen
        },
        style,
      ]}
    >
      <View
        style={[styles.fullWidthDivider, { backgroundColor: borderColor }]}
      />
      <View style={styles.left}>
        <ThemedText type="title">{title}</ThemedText>
        {subtitle ? (
          <ThemedText
            type="default"
            lightColor="#808080"
            darkColor="#93a1a4"
            style={styles.subtitle}
          >
            {subtitle}
          </ThemedText>
        ) : null}
      </View>

      {icon && onIconPress ? (
        <View style={styles.right}>
          <ThemedButton
            buttonType="circular"
            icon={icon}
            onPress={onIconPress}
          />
        </View>
      ) : (
        <View style={styles.rightPlaceholder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 28,
    paddingBottom: 10,
  },
  left: {
    flex: 1,
    flexDirection: "column",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
  },
  right: {
    marginLeft: 12,
  },
  rightPlaceholder: {
    width: 40,
    height: 40,
  },
  fullWidthDivider: {
    position: "absolute",
    left: -1000,
    right: -1000,
    bottom: 0,
    height: 1,
  },
});
