import { StyleSheet, Pressable, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';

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
  const [fav, setFav] = useState(favorite);

  function toggleFav() {
    const next = !fav;
    setFav(next);
    onFavoritePress?.(next);
  }

  return (
    <Pressable onPress={onPress} style={[styles.container, style]}>
      <View style={styles.card}>
        
		<View style={styles.imageContainer}>
          <Image source={image as any} style={styles.image} />
          <Pressable onPress={toggleFav} style={styles.favButton} hitSlop={8}>
            <ThemedText style={[styles.favIcon]}>{fav ? '❤' : '🤍'}</ThemedText>
          </Pressable>
        </View>

        <View style={styles.info}>
          <ThemedText type="defaultSemiBold" style={styles.title} numberOfLines={2}>
            {title}
          </ThemedText>

          <View style={styles.detailColumn}>
            {distance ? <ThemedText style={styles.meta}>{distance}</ThemedText> : null}
            {timeAgo ? <ThemedText style={styles.meta}>{timeAgo}</ThemedText> : null}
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
    overflow: 'hidden',

  },
  imageContainer: {
    width: '100%',
    height: 140,
  },
  image: {
    width: '100%',
    height: '100%',
	borderRadius: 18,
  },
  favButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  favIcon: {
    fontSize: 16,
  },
  info: {
    padding: 12,
  },
  title: {
    marginBottom: 6,
  },
  detailColumn: {
    flexDirection: 'column',
  },
  meta: {
    fontSize: 14,
    color: '#6b6b6b',
  },
  metaSeparator: {
    fontSize: 14,
    color: '#6b6b6b',
    marginHorizontal: 2,
  },
});

export default Card;
