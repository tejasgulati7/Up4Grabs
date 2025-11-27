import React from "react";
import { View, StyleSheet, type ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import useThemeColor from "../hooks/use-theme-color";
import { ThemedText } from "./themed-text";
import ThemedButton from "./themed-button";

export type HeaderProps = {
  // Has optional subtitle and button
  title: string;
  subtitle?: string;
  icon?: string | React.ReactNode;
  onIconPress?: () => void;
  notificationIcon?: React.ReactNode;
  onNotificationPress?: () => void;
  style?: ViewStyle;
  post?: boolean;
};

export default function Header({
  title,
  subtitle,
  icon,
  onIconPress,
  notificationIcon,
  onNotificationPress,
  style,
  post,
}: HeaderProps) {
  const borderColor = useThemeColor(
    { light: "#e6e6e6", dark: "#1f2a33" },
    "card"
  );
  const router = useRouter();

  // Post Header
  if (post) {
    return (
      <View
        style={[
          styles.postRoot,
          {
            // border line rendered separately to ensure it spans the full screen
          },
          style,
        ]}
      >
        <View
          style={[styles.fullWidthDivider, { backgroundColor: borderColor }]}
        />

        {icon && onIconPress && (
          <ThemedButton
            buttonType="circular"
            icon={icon}
            onPress={onIconPress}
            style={styles.backButton}
          />
        )}
        <ThemedText type="title" style={styles.postTitle}>
          {title}
        </ThemedText>
      </View>
    );
  }

  // Handle different icon types
  const renderRightButton = () => {
    if (!icon) return <View style={styles.rightPlaceholder} />;

    if (icon === "back") {
      return (
        <View style={styles.leftButton}>
          <ThemedButton
            buttonType="circular"
            icon="←"
            onPress={onIconPress || (() => router.back())}
          />
        </View>
      );
    }

    if (icon === "settings") {
      return (
        <View style={styles.right}>
          <ThemedButton
            buttonType="circular"
            icon={<Ionicons name="settings-outline" size={24} color="#fff" />}
            onPress={onIconPress}
          />
        </View>
      );
    }

    if (icon === "categories") {
      return (
        <View style={styles.right}>
          <ThemedButton
            buttonType="primary"
            title="Categories"
            onPress={onIconPress || (() => router.push("/watchlist-categories" as any))}
            style={{
              backgroundColor: "#3b82f6",
              paddingHorizontal: 16,
              paddingVertical: 8,
              minHeight: 40,
            }}
          />
        </View>
      );
    }

    // Default (e.g., "+")
    return (
      <View style={styles.right}>
        <ThemedButton
          buttonType="primary"
          title={`Post Item ${icon}`}
          onPress={onIconPress}
          style={{
            backgroundColor: "#3b82f6",
            paddingHorizontal: 16,
            paddingVertical: 8,
            minHeight: 40,
          }}
        />
      </View>
    );
  };

  // Default Header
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
      
      {icon === "back" && renderRightButton()}
      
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

      {icon !== "back" && (
        <View style={styles.rightContainer}>
          {notificationIcon && onNotificationPress && (
            <ThemedButton
              buttonType="circular"
              icon={notificationIcon}
              onPress={onNotificationPress}
              style={{ marginRight: 8 }}
            />
          )}
          {renderRightButton()}
        </View>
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
  postRoot: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    paddingTop: 28,
    paddingBottom: 10,
  },
  left: {
    flex: 1,
    flexDirection: "column",
  },
  leftButton: {
    marginRight: 12,
  },
  backButton: {
    position: "absolute",
    left: 12,
    top: 15,
  },
  postTitle: {
    textAlign: "center",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
  },
  right: {
    marginLeft: 12,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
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
