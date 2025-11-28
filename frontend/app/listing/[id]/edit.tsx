import { ThemedView } from "../../components/themed-view";
import { ScrollView, StyleSheet, View, ActivityIndicator, Alert } from "react-native";
import ItemDetailsRow from "../../components/posting/item-details-row";
import { useState, useEffect } from "react";
import { UploadPhotoRow } from "../../components/posting/upload-photo-row";
import CascadingCategoryDropdown from "../../components/posting/cascading-category-dropdown";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ThemedButton } from "../../components/themed-button";
import { ThemedText } from "../../components/themed-text";
import { useAuth } from "@/lib/auth-context";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/lib/supabase";
import { decode } from "base64-arraybuffer";

export default function EditListing() {
    const router = useRouter();
    const { auth } = useAuth();
    const { id } = useLocalSearchParams();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [condition, setCondition] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const [postalCodeError, setPostalCodeError] = useState<string | null>(null);
    const [urls, setUrls] = useState<string[]>([]);
    const [attributes, setAttributes] = useState<Record<string, string>>({});

    // Fetch listing data
    useEffect(() => {
        const fetchListing = async () => {
            try
            {
                const res = await fetch(
                    `https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/listings/${id}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${auth.accessToken}`,
                        },
                    }
                );

                if (!res.ok)
                {
                    throw new Error("Failed to fetch listing");
                }

                const data = await res.json();

                setTitle(data.title || "");
                setDescription(data.description || "");
                setCategory(data.categoryPath || "");
                setCondition(data.condition || "");
                setUrls(data.photoUrls || []);
                setAttributes(data.attributes || {});
                setLoading(false);
            } catch (error)
            {
                console.error("Error fetching listing:", error);
                Alert.alert("Error", "Failed to load listing");
                setLoading(false);
            }
        };

        if (id && auth.accessToken)
        {
            fetchListing();
        }
    }, [id, auth.accessToken]);

    const updateListing = async () => {
        setSaving(true);
        setPostalCodeError(null);

        // Get location from postal code via geocoder API if postal code is provided
        let lat: number | null = null;
        let lng: number | null = null;

        if (postalCode.trim())
        {
            try
            {
                const geoRes = await fetch(
                    `https://geocoder.ca/?locate=${encodeURIComponent(postalCode)}&json=1`
                );
                const geoJson = await geoRes.json();

                if (geoJson?.error)
                {
                    setPostalCodeError("Postal code is invalid");
                    setSaving(false);
                    return;
                }

                const latStr = geoJson?.latt;
                const lngStr = geoJson?.longt;
                const parsedLat = typeof latStr === "string" ? parseFloat(latStr) : NaN;
                const parsedLng = typeof lngStr === "string" ? parseFloat(lngStr) : NaN;

                if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng))
                {
                    lat = parsedLat;
                    lng = parsedLng;
                } else
                {
                    console.error("Could not resolve postal code to coordinates");
                    setPostalCodeError("Postal code is invalid");
                    setSaving(false);
                    return;
                }
            } catch (error)
            {
                console.error("Error fetching geocoder data:", error);
                setPostalCodeError("Failed to verify postal code. Please try again.");
                setSaving(false);
                return;
            }
        }

        const body: any = {
            title: title.trim(),
            description: description.trim(),
            categoryPath: category,
            condition: condition,
            photoUrls: urls,
            attributes: attributes,
        };

        // Only update location if postal code was provided
        if (lat !== null && lng !== null)
        {
            body.publicCenter = {
                lat: lat,
                lng: lng,
            };
        }

        try
        {
            console.log("Updating listing with body:", body);
            const res = await fetch(
                `https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/listings/${id}`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${auth.accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(body),
                }
            );

            console.log("Response status:", res.status);

            if (!res.ok)
            {
                const text = await res.text();
                throw new Error(`Update listing failed: ${res.status} ${text}`);
            }

            console.log("Update successful, navigating to success screen");
            // Navigate to success screen
            router.replace(`/listing/${id}/update-success` as any);
        } catch (error)
        {
            Alert.alert("Error", `Failed to update listing: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally
        {
            setSaving(false);
        }
    };

    const handleAddPhoto = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted")
        {
            Alert.alert("Permission Required", "Please grant permission to access photos.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsMultipleSelection: false,
            quality: 1,
            base64: false,
        });

        if (result.canceled || !result.assets || result.assets.length === 0)
        {
            return;
        }

        try
        {
            const img = result.assets[0];

            // Convert image to base64
            let base64: string | null = null;
            if (img.base64)
            {
                base64 = img.base64;
            } else
            {
                const response = await fetch(img.uri);
                const blob = await response.blob();
                base64 = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result?.toString().split(",")[1] || "");
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
            }

            if (typeof base64 === "string")
            {
                const buffer = decode(base64);
                const file = `uploads/${Date.now()}.png`;
                const { data, error } = await supabase
                    .storage
                    .from('listing-images')
                    .upload(file, buffer, {
                        contentType: 'image/png'
                    });

                if (error)
                {
                    console.error("Image upload error to supabase", error.message, error);
                    Alert.alert("Error", "Failed to upload photo. Please try again.");
                    return;
                }

                if (data)
                {
                    const { data: publicUrl } = supabase
                        .storage
                        .from('listing-images')
                        .getPublicUrl(data.path);
                    if (publicUrl)
                    {
                        setUrls([...urls, publicUrl.publicUrl]);
                    }
                }
            }
        } catch (error)
        {
            console.error("Error uploading photo:", error);
            Alert.alert("Error", "Failed to upload photo. Please try again.");
        }
    };

    const handleRemovePhoto = (index: number) => {
        const newUrls = [...urls];
        newUrls.splice(index, 1);
        setUrls(newUrls);
    };

    if (loading)
    {
        return (
            <ThemedView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    return (
        <ThemedView style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
                <View style={styles.headerRow}>
                    <ThemedText type="title">Edit Listing</ThemedText>
                </View>

                <View style={styles.section}>
                    <UploadPhotoRow
                        images={urls}
                        urls={urls}
                        accessToken={auth.accessToken || undefined}
                        onUrlsUpdate={setUrls}
                        onAdd={handleAddPhoto}
                        onRemove={handleRemovePhoto}
                    />
                </View>

                <View style={styles.section}>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                        Title
                    </ThemedText>
                    <ItemDetailsRow
                        placeholder="e.g. Wooden Coffee Table"
                        value={title}
                        onChangeText={setTitle}
                    />
                </View>

                <View style={styles.section}>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                        Description
                    </ThemedText>
                    <ItemDetailsRow
                        placeholder="Describe your item..."
                        value={description}
                        onChangeText={setDescription}
                        multiline
                    />
                </View>

                <View style={styles.section}>
                    <CascadingCategoryDropdown
                        value={category}
                        onChange={setCategory}
                        attributes={attributes}
                        onAttributesChange={setAttributes}
                    />
                </View>

                <View style={styles.section}>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                        Condition
                    </ThemedText>
                    <ItemDetailsRow
                        placeholder="e.g. Good"
                        value={condition}
                        onChangeText={setCondition}
                    />
                </View>

                <View style={styles.section}>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                        Postal Code (Optional)
                    </ThemedText>
                    <ItemDetailsRow
                        placeholder="e.g. M5S 1A1"
                        value={postalCode}
                        onChangeText={setPostalCode}
                    />
                    {postalCodeError && (
                        <View style={styles.errorContainer}>
                            <ThemedText style={styles.errorText}>{postalCodeError}</ThemedText>
                        </View>
                    )}
                </View>

                <ThemedButton
                    title={saving ? "Updating..." : "Update Listing"}
                    buttonType="primary"
                    onPress={updateListing}
                    disabled={saving || !title.trim() || !description.trim()}
                />
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    section: {
        gap: 8,
    },
    sectionTitle: {
        marginBottom: 4,
    },
    errorContainer: {
        marginTop: 4,
    },
    errorText: {
        color: "#ef4444",
        fontSize: 14,
    },
});
