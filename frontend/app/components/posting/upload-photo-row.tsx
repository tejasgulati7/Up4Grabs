import { StyleSheet, View, Pressable, Image as RNImage } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { AntDesign } from '@expo/vector-icons';

export type UploadPhotoRowProps = {
  images?: Array<number | { uri: string } | string>;
  onAdd?: () => void;
  onRemove?: (index: number) => void;
};

export function UploadPhotoRow({ images = [], onAdd, onRemove }: UploadPhotoRowProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Photos</ThemedText>

      <View style={styles.row}>
        {images.length > 0 ? (
          <Image source={images[0] as any} style={styles.thumb} contentFit="cover" />
        ) : (
          <View style={styles.thumbPlaceholder} />
        )}

        <Pressable style={styles.addPlaceholder} onPress={onAdd}>
          <View style={styles.dashedBox}>
            <AntDesign name="camera" size={28} color="#9aa3ad" />
          </View>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: 12,
  },
  thumbPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 12,
    backgroundColor: '#f2f2f2',
  },
  addPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 12,
  },
  dashedBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed' as const,
    borderColor: '#cfd7db',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
export default UploadPhotoRow;
