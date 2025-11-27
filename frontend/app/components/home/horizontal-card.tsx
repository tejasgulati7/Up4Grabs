import { StyleSheet, Pressable, View, type ViewStyle, Platform } from "react-native";
import { Image } from "expo-image";

import { ThemedText } from "../themed-text";
import { ThemedButton } from "../themed-button";

export type CardProps = {
  image?: number | { uri: string } | string;
  title: string;
  location?: string;
  timeAgo?: string;
  status?: string;
  posterImage?: number | { uri: string } | string;
  posterName?: string;
  onPress?: () => void;
  style?: ViewStyle;
};

export function HorizontalCard({
  image,
  title,
  location,
  timeAgo,
  status,
  posterImage,
  posterName,
  onPress,
  style,
}: CardProps) {
  const getStatusLabel = (status?: string) => {
    if (status === "reserved") return "RESERVED";
    if (status === "taken") return "CLAIMED";
    return null;
  };

  const statusLabel = getStatusLabel(status);

  return (
    <Pressable onPress={onPress} style={[styles.container, style]}>
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image source={image as any} style={styles.image} />

          {/* Status Badge Overlay */}
          {statusLabel && (
            <View style={styles.statusBadge}>
              <ThemedText style={styles.statusText}>{statusLabel}</ThemedText>
            </View>
          )}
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
            {location ? (
              <ThemedText style={styles.meta}>{location}</ThemedText>
            ) : null}
            {timeAgo ? (
              <ThemedText style={styles.meta}>{timeAgo}</ThemedText>
            ) : null}
          </View>

          <View style={styles.posterRow}>
            <Image source={posterImage as any} style={styles.posterImage} />
            {posterName ? (
              <ThemedText style={styles.posterText}>{posterName}</ThemedText>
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
    flexDirection: "row",
    alignItems: "flex-start",
  },
  imageContainer: {
    // Even smaller and square on web; original size on mobile
    width: Platform.OS === "web" ? "14%" : "30%",
    maxWidth: Platform.OS === "web" ? 140 : undefined,
    height: Platform.OS === "web" ? undefined : 110,
    aspectRatio: Platform.OS === "web" ? 1 : undefined,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },
  statusBadge: {
    position: "absolute",
    top: 4,
    left: 4,
    backgroundColor: "rgba(239, 68, 68, 0.95)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  posterImage: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
  },
  favButton: {
    position: "absolute",
    top: 8,
    left: 8,
  },
  info: {
    // Ensure text area occupies remaining space and is wider than the image
    flex: 1,
    padding: 12,
    marginTop: -9,
  },
  title: {
    marginBottom: 5,
  },
  detailColumn: {
    flexDirection: "column",
  },
  posterRow: {
    flexDirection: "row",
    marginTop: 3,
  },
  meta: {
    fontSize: 14,
    color: "#6b6b6b",
    marginTop: -2,
  },
  posterText: {
    fontSize: 14,
    color: "#6b6b6b",
    marginLeft: 10,
  },
});

export default HorizontalCard;
