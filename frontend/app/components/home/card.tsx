import { StyleSheet, Pressable, View, type ViewStyle } from "react-native";
import { Image } from "expo-image";

import { ThemedText } from "@/components/themed-text";
import { ThemedButton } from "@/components/themed-button";

export type CardProps = {
  image?: number | { uri: string } | string;
  title: string;
  distance?: string;
  timeAgo?: string;
  favorite?: boolean;
  onPress?: () => void;
  onFavoritePress?: (next: boolean) => void;
  style?: ViewStyle;
};

export function Card({
  image,
  title,
  distance,
  timeAgo,
  favorite = false,
  onPress,
  onFavoritePress,
  style,
}: CardProps) {
  return (
    <Pressable onPress={onPress} style={[styles.container, style]}>
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image source={image as any} style={styles.image} />
          <ThemedButton
            buttonType="favorite"
            favorite={favorite}
            onFavoriteChange={onFavoritePress}
            style={styles.favButton}
            hitSlop={8}
          />
        </View>

        <View style={styles.info}>
          <ThemedText
            type="defaultSemiBold"
            style={styles.title}
            numberOfLines={2}
          >
            {title}
          </ThemedText>

          <View style={styles.detailColumn}>
            {distance ? (
              <ThemedText style={styles.meta}>{distance}</ThemedText>
            ) : null}
            {timeAgo ? (
              <ThemedText style={styles.meta}>{timeAgo}</ThemedText>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    height: 140,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },
  favButton: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  info: {
    padding: 12,
  },
  title: {
    marginBottom: 6,
  },
  detailColumn: {
    flexDirection: "column",
  },
  meta: {
    fontSize: 14,
    color: "#6b6b6b",
  },
  metaSeparator: {
    fontSize: 14,
    color: "#6b6b6b",
    marginHorizontal: 2,
  },
});

export default Card;
