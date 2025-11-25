import {
  StyleSheet,
  Pressable,
  type PressableProps,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";

import { ThemedText } from "./themed-text";
import ThemedView from "./themed-view";

export type ThemedButtonProps = PressableProps & {
  title?: string;
  buttonType?: "primary" | "circular" | "favorite" | "clear";
  icon?: string | React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  favorite?: boolean;
  onFavoriteChange?: (isFavorite: boolean) => void;
  lightColor?: string;
  darkColor?: string;
};

export function ThemedButton({
  title,
  buttonType = "primary",
  icon,
  disabled = false,
  loading = false,
  favorite: initialFavorite = false,
  onFavoriteChange,
  lightColor,
  darkColor,
  style,
  onPress,
  ...rest
}: ThemedButtonProps) {
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const isDisabled = disabled || loading;

  const handlePress = (e: any) => {
    if (buttonType === "favorite") {
      const newFavorite = !isFavorite;
      setIsFavorite(newFavorite);
      onFavoriteChange?.(newFavorite);
      onPress?.(e);
    } else {
      onPress?.(e);
    }
  };

  const getTypeStyle = () => {
    switch (buttonType) {
      case "circular":
        return styles.circularButton;
      case "favorite":
        return styles.favoriteButton;
      case "clear":
        return styles.clearButton;
      default:
        return styles.primaryButton;
    }
  };

  const getDisabledStyle = () => {
    if (!isDisabled) return undefined;
    return styles.disabledButton;
  };

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="small" color="#FFFFFF" />;
    }

    if (buttonType === "favorite") {
      return (
        <ThemedText
          style={[
            styles.favoriteIcon,
            isFavorite
              ? styles.favoriteIconActive
              : styles.favoriteIconInactive,
          ]}
        >
          ♥
        </ThemedText>
      );
    }

    if (buttonType === "circular" && icon) {
      return <ThemedText style={styles.circularIcon}>{icon}</ThemedText>;
    }

    if (title && icon && buttonType === "primary") {
      const fullText = (
        <ThemedView style= {[styles.primaryButton, {flexDirection: "row", alignItems: "center"}]}>
          <ThemedText style={[{ marginRight: 5}, styles.buttonText]}>{icon}</ThemedText>
          <ThemedText>{title}</ThemedText>
        </ThemedView>
      )
      return fullText;
    }

    if (title && icon && buttonType === "clear") {
      const fullText = (
        <ThemedView style= {[{flexDirection: "row", alignItems: "center", backgroundColor: "transparent"}]}>
          <ThemedText style={[{ marginRight: 5}, styles.buttonText]}>{icon}</ThemedText>
          <ThemedText>{title}</ThemedText>
        </ThemedView>
      )
      return fullText;
    }

    if (title) {
      return <ThemedText style={styles.buttonText}>{title}</ThemedText>;
    }

    return null;
  };

  return (
    <Pressable
      disabled={isDisabled}
      onPress={handlePress}
      style={({ pressed }) => {
        const dynamicStyle =
          typeof style === "function"
            ? style({
                pressed,
                hovered: false,
              })
            : style;
        return [
          styles.button,
          getTypeStyle(),
          getDisabledStyle(),
          pressed && !isDisabled && styles.pressed,
          dynamicStyle,
        ];
      }}
      {...rest}
    >
      {renderContent()}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  // Primary Button - Blue
  primaryButton: {
    backgroundColor: "#3b82f6",
  },
  // Clear Button 
  clearButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#6b6b6b"
  },
  // Circular Button - Blue with Icon
  circularButton: {
    width: 40,
    height: 40,
    borderRadius: 28,
    backgroundColor: "#3b82f6",
    padding: 0,
    minHeight: 40,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  circularIcon: {
    fontSize: 28,
    lineHeight: 28,
    color: "#FFFFFF",
    fontWeight: "400",
    textAlign: "center",
  },
  // Favorite Button
  favoriteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    padding: 0,
    minHeight: 36,
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  favoriteIcon: {
    fontSize: 20,
    lineHeight: 20,
    textAlign: "center",
  },
  favoriteIconActive: {
    color: "#FA2B36",
  },
  favoriteIconInactive: {
    color: "#808080",
  },
  // Disabled States
  disabledButton: {
    opacity: 0.5,
  },
  // Pressed State
  pressed: {
    opacity: 0.7,
  },
});

export default ThemedButton;

