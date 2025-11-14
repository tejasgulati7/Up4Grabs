import * as React from "react";
import { View, Image, TouchableOpacity, StyleSheet } from "react-native";
import { ThemedText } from "../components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import { getTimeAgo } from "../utils/date-utils";

type Listing = {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    photoUrls: string[];
    views?: number;
    interested?: number;
    city?: string;
    description?: string;
    condition?: string;
    ownerId?: string;
};

interface ListingCardProps {
    listing: Listing;
    isDark: boolean;
    onPress: () => void;
}

export function ListingCard({ listing, isDark, onPress }: ListingCardProps) {
    const isAvailable = listing.status === "available";

    return (
        <TouchableOpacity
            style={[styles.listingCard, isDark && styles.listingCardDark]}
            onPress={onPress}
        >
            <View style={styles.listingImage}>
                {listing.photoUrls && listing.photoUrls.length > 0 ? (
                    <Image
                        source={{ uri: listing.photoUrls[0] }}
                        style={styles.listingImageContent}
                    />
                ) : (
                    <View style={styles.placeholderListingImage}>
                        <Ionicons name="image-outline" size={32} color="#9ca3af" />
                    </View>
                )}
            </View>

            <View style={styles.listingDetails}>
                <ThemedText type="defaultSemiBold">{listing.title}</ThemedText>

                <View style={styles.listingStatus}>
                    <View
                        style={[
                            styles.statusBadge,
                            isAvailable ? styles.statusActive : styles.statusClaimed,
                        ]}
                    >
                        <ThemedText
                            style={[styles.statusText, { color: isAvailable ? "#059669" : "#3B82F6" }]}
                        >
                            {isAvailable ? "Active" : "Claimed"}
                        </ThemedText>
                    </View>
                    <ThemedText style={styles.timeAgoText}>
                        {getTimeAgo(listing.createdAt)}
                    </ThemedText>
                </View>

                <ThemedText style={styles.listingMetaText}>
                    {listing.views || 0} views · {listing.interested || 0} interested
                </ThemedText>
            </View>

            <Ionicons name="create-outline" size={20} color="#6b7280" />
        </TouchableOpacity>
    );
}

export function EmptyListings() {
    return (
        <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={48} color="#9ca3af" />
            <ThemedText style={styles.emptyStateText}>No listings yet</ThemedText>
        </View>
    );
}

const styles = StyleSheet.create({
    listingCard: {
        flexDirection: "row",
        backgroundColor: "#f9fafb",
        borderRadius: 12,
        padding: 12,
        gap: 12,
        alignItems: "center",
    },
    listingCardDark: {
        backgroundColor: "#111827",
    },
    listingImage: {
        width: 64,
        height: 64,
        borderRadius: 8,
        overflow: "hidden",
    },
    placeholderListingImage: {
        width: "100%",
        height: "100%",
        backgroundColor: "#f3f4f6",
        alignItems: "center",
        justifyContent: "center",
    },
    listingImageContent: {
        width: "100%",
        height: "100%",
        borderRadius: 8,
    },
    listingDetails: {
        flex: 1,
    },
    listingStatus: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    statusActive: {
        backgroundColor: "#d1fae5",
    },
    statusClaimed: {
        backgroundColor: "#dbeafe",
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600",
    },
    timeAgoText: {
        fontSize: 12,
        color: "#6b7280",
        marginLeft: 8,
    },
    listingMetaText: {
        fontSize: 12,
        color: "#6b7280",
        marginTop: 4,
    },
    emptyState: {
        alignItems: "center",
        paddingVertical: 40,
    },
    emptyStateText: {
        color: "#6b7280",
        marginTop: 12,
    },
});
