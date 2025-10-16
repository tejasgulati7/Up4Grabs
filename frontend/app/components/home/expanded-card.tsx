import { StyleSheet, View, Image as RNImage } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';

type Owner = {
  name: string;
  avatar?: number | { uri: string } | string;
  itemsShared?: number;
};

export type ExpandedCardProps = {
  image?: number | { uri: string } | string;
  title: string;
  description?: string;
  owner?: Owner;
  location?: string;
  available?: string;
  posted?: string;
  category?: string;
  condition?: string;
  distance?: string;
};

export default function ExpandedCard({ image, title, description, owner, location, available, posted, category, distance, condition }: ExpandedCardProps) {
  return (
    <ThemedView style={styles.container}>
      {image ? (
        <Image source={image as any} style={styles.headerImage} contentFit="cover" />
      ) : null}
        
        <ThemedText type='subtitle' style={styles.title}>{title}</ThemedText>
        <ThemedText>{category} • {condition} • {distance} </ThemedText>

      <View style={styles.content}>
        {owner ? (
          <View style={styles.profileRow}>
            {owner.avatar ? (
              <Image source={owner.avatar as any} style={styles.avatar} contentFit="cover" />
            ) : (
              <RNImage style={styles.avatar} source={require('../../../assets/images/icon.png')} />
            )}
            <View style={styles.profileText}>
              <ThemedText type="defaultSemiBold">{owner.name}</ThemedText>
              <ThemedText style={styles.subtle}>{owner.itemsShared ?? 0} items shared</ThemedText>
            </View>
            <View style={styles.viewProfileButton}>
              <ThemedText style={styles.viewProfileText}>View profile</ThemedText>
            </View>
          </View>
        ) : null}


        {description ? (
            <View style={{marginTop: 16}}>
            <ThemedText type="subtitle">About this item</ThemedText>
          <ThemedText style={styles.description}>{description}</ThemedText>
            </View>
        ) : null}

        <View style={styles.divider} />

        <ThemedText type="subtitle">Pickup details</ThemedText>
        <View style={styles.detailsTable}>
          <View style={styles.row}><ThemedText style={styles.detailKey}>Location</ThemedText><ThemedText style={styles.detailValue}>{location}</ThemedText></View>
          <View style={styles.row}><ThemedText style={styles.detailKey}>Available</ThemedText><ThemedText style={styles.detailValue}>{available}</ThemedText></View>
          <View style={styles.row}><ThemedText style={styles.detailKey}>Posted</ThemedText><ThemedText style={styles.detailValue}>{posted}</ThemedText></View>
        </View>

        <View style={styles.safetyBox}>
          <ThemedText type="defaultSemiBold" style={styles.safetyTitle}>Safety first</ThemedText>
          <ThemedText style={styles.safetyText}>Meet in a public place and trust your instincts. Never share personal information until you meet in person.</ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  headerImage: {
    width: '100%',
    height: 220,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  profileText: {
    flex: 1,
  },
  viewProfileButton: {
    borderWidth: 1,
    borderColor: '#000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  viewProfileText: {
    fontSize: 14,
  },
  subtle: {
    color: '#6b6b6b',
    fontSize: 14,
  },
  title: {
    marginTop: 16,
  },
  description: {
    fontSize: 16,
    color: '#2c2c2c',
  },
  divider: {
    height: 1,
    backgroundColor: '#e6e6e6',
    marginVertical: 8,
  },
  detailsTable: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailKey: {
    color: '#4d4d4d',
    fontSize: 16,
  },
  detailValue: {
    fontSize: 16,
  },
  safetyBox: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#fdeca6',
    backgroundColor: '#fff9e6',
    padding: 12,
    borderRadius: 10,
  },
  safetyTitle: {
    marginBottom: 6,
  },
  safetyText: {
    color: '#3b3b3b',
  },
});
