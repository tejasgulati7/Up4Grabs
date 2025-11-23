import { StyleSheet, Pressable, View, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { ThemedText } from "../themed-text";

export type BlockProps = {
  imageProfile?: number | { uri: string } | string;
  imageItem?: number | { uri: string } | string;
  name: string;
  title?: string;
  timeAgo?: string;
  lastMessage?: string;
  onPress?: () => void;
  style?: ViewStyle;
};

export function MessageBlock({
  imageProfile,
  imageItem,
  name,
  title,
  timeAgo,
  lastMessage,
  onPress,
  style,
}: BlockProps) {

  return (
    <Pressable onPress={onPress} style={[styles.container, style]}>
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image 
          source={
            imageProfile
              ? imageProfile as any
              : require("@/assets/images/icon.png")
          }
          style={styles.imageProfile} />
        </View>

        <View style={styles.info}>
        
          <View style={styles.rowStyle}>
          <ThemedText
            type="defaultSemiBold"
            style={styles.title}
            numberOfLines={2}
          >
            {name}
          </ThemedText>
          {timeAgo ? (
              <ThemedText style={styles.posterText}>{timeAgo}</ThemedText>
            ) : null}
          </View>

          <View style={styles.rowStyle}>
            <Image 
            source={
              imageItem 
                ? imageItem as any
                : require("@/assets/images/icon.png")
            }
            style={styles.itemImage} />
            {title ? (
              <ThemedText style={styles.posterText}>{title}</ThemedText>
            ) : null}
          </View>
          
          {lastMessage ? (
              <ThemedText style={styles.messageText}>{lastMessage}</ThemedText>
            ) : <ThemedText style={styles.messageText}>{"No messages yet!"}</ThemedText>}
          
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
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#B0B0B0", 
    
  },
  messageText: {
    fontSize: 15,
    marginTop: 8
  },
  imageContainer: {
    width: "30%",
    height: 110,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },
  imageProfile: {
    marginTop: 10,
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  itemImage: {
    width: 25,
    height: 25,
    borderRadius: 2
  },
  favButton: {
    position: "absolute",
    top: 8,
    left: 8,
  },
  star: {
    fontSize: 10,
    lineHeight: 12,
    marginLeft: 10,
    marginTop: 5,
    marginRight: -3,
  },
  info: {
    marginTop: 10,
  },
  title: {
    marginBottom: 5,
  },
  detailColumn: {
    flexDirection: "column",
  },
  rowStyle: {
    flexDirection: "row",
    marginTop: 2,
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

export default MessageBlock;
