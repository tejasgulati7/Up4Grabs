import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { decode } from "base64-arraybuffer";
import { Image } from "expo-image";

import { ThemedView } from "../components/themed-view";
import { ThemedText } from "../components/themed-text";
import { ThemedButton } from "../components/themed-button";
import Header from "../components/header";
import { useAuth } from "../../lib/auth-context";
import { supabase, SUPABASE_URL } from "../../lib/supabase";
import { useThemeColor } from "../hooks/use-theme-color";
import { parseWKB } from "../utils/location";

type UserProfile = {
  id: string;
  displayName: string;
  photoUrl: string | null;
  city: string | null;
  publicCenter: string;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
};

export default function Settings() {
  const router = useRouter();
  const { auth, clearAuth } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [city, setCity] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const backgroundColor = useThemeColor({}, "background");
  const inputBgColor = useThemeColor({ light: "#f2f2f4", dark: "#2c2c2e" }, "card");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({ light: "#9aa2a6", dark: "#6b6b6b" }, "text");

  useEffect(() => {
    let mounted = true;
    const checkAuthAndFetch = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (!mounted) return;
        
        if (sessionError || !session) {
          setAuthChecked(true);
          setLoading(false);
          const timer = setTimeout(() => {
            if (router.canGoBack()) {
              router.dismissAll();
            }
            router.replace("/login");
          }, 0);
          return () => clearTimeout(timer);
        }
        
        const {
          data: { user },
        } = await supabase.auth.getUser();
        
        if (!user || !mounted) {
          setAuthChecked(true);
          setLoading(false);
          return;
        }
        
        setAuthChecked(true);
        
        const token = session.access_token;
        
        if (!token || !mounted) {
          setLoading(false);
          return;
        }

        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/users/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (mounted) {
          if (response.ok) {
            const data = await response.json();
            setProfile(data);
            setDisplayName(data.displayName || "");
            setCity(data.city || "");
            setPhotoUrl(data.photoUrl || "");
          }
        }
      } catch (error) {
        console.error("Error checking auth or fetching profile:", error);
        if (mounted) {
          setAuthChecked(true);
          Alert.alert("Error", "Failed to load profile settings.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    checkAuthAndFetch();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (authChecked && !auth.accessToken) {
      const timer = setTimeout(() => {
        if (router.canGoBack()) {
          router.dismissAll();
        }
        router.replace("/login");
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [authChecked, auth.accessToken]);

  const handleImageUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Gallery permission is required to upload photos.");
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (result.canceled || !result.assets[0].base64) {
        return;
      }

      setUploadingImage(true);
      const base64 = result.assets[0].base64;
      const buffer = decode(base64);
      const file = `profile-images/${profile?.id || Date.now()}.png`;

      const { data, error } = await supabase.storage
        .from("listing-images")
        .upload(file, buffer, {
          contentType: "image/png",
          upsert: true,
        });

      if (error) throw error;

      if (data) {
        const { data: publicUrl } = supabase.storage
          .from("listing-images")
          .getPublicUrl(data.path);

        if (publicUrl) {
          setPhotoUrl(publicUrl.publicUrl);
        }
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      Alert.alert("Error", "Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);

    try {
      const updates: any = {
        displayName,
        city,
        photoUrl: photoUrl || null,
      };

      if (postalCode) {
        const geoRes = await fetch(
            `https://geocoder.ca/?locate=${encodeURIComponent(postalCode)}&json=1`
        );
        const geoJson = await geoRes.json();
        const latStr = geoJson?.latt;
        const lngStr = geoJson?.longt;
        const lat = typeof latStr === "string" ? parseFloat(latStr) : NaN;
        const lng = typeof lngStr === "string" ? parseFloat(lngStr) : NaN;

        if (Number.isFinite(lat) && Number.isFinite(lng)) {
            updates.publicCenter = `POINT(${lng} ${lat})`;
        } else {
            Alert.alert("Error", "Could not resolve that postal code. Please try another one.");
            setSaving(false);
            return;
        }
      }

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/users/${profile.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.accessToken}`,
          },
          body: JSON.stringify(updates),
        }
      );

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        setPostalCode("");
        Alert.alert("Success", "Profile updated successfully.");
      } else {
        const errorData = await response.json();
        console.error("Update error:", errorData);
        Alert.alert("Error", errorData.message || "Failed to update profile.");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            console.log("Starting logout process...");
            const { error } = await supabase.auth.signOut();
            console.log("Supabase signOut completed. Error:", error);
            
            if (error) throw error;
            
            console.log("Clearing auth context...");
            clearAuth();
            
          } catch (error) {
            console.error("Error logging out:", error);
            Alert.alert("Error", "Failed to log out.");
          }
        },
      },
    ]);
  };

  if (loading || !authChecked) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Loading settings...</ThemedText>
      </ThemedView>
    );
  }

  if (authChecked && !auth.accessToken) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Redirecting...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <Header
        title="Settings"
        post={true}
        icon={<Ionicons name="arrow-back" size={24} color="#fff" /> as any}
        onIconPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace("/profile");
          }
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Edit Profile
            </ThemedText>

            <View style={styles.profileImageContainer}>
               <View style={styles.imageWrapper}>
                  {photoUrl ? (
                    <Image
                      source={{ uri: photoUrl }}
                      style={styles.profileImage}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={[styles.profileImage, styles.placeholderImage, { backgroundColor: inputBgColor }]}>
                      <Ionicons name="person" size={40} color={placeholderColor} />
                    </View>
                  )}
                  <Pressable 
                    style={styles.editIconBadge} 
                    onPress={handleImageUpload}
                    disabled={uploadingImage}
                  >
                    {uploadingImage ? (
                         <Ionicons name="sync" size={14} color="#fff" /> 
                    ) : (
                         <Ionicons name="camera" size={14} color="#fff" />
                    )}
                  </Pressable>
               </View>
               <ThemedText style={styles.changePhotoText} onPress={handleImageUpload}>
                 {uploadingImage ? "Uploading..." : "Change Profile Photo"}
               </ThemedText>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemiBold">Display Name</ThemedText>
              <View style={[styles.inputRow, { backgroundColor: inputBgColor }]}>
                <Ionicons name="person-outline" size={20} color={placeholderColor} style={styles.inputIcon} />
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Enter your name"
                  style={[styles.input, { color: textColor }]}
                  placeholderTextColor={placeholderColor}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemiBold">City</ThemedText>
              <View style={[styles.inputRow, { backgroundColor: inputBgColor }]}>
                <Ionicons name="location-outline" size={20} color={placeholderColor} style={styles.inputIcon} />
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Enter your city"
                  style={[styles.input, { color: textColor }]}
                  placeholderTextColor={placeholderColor}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemiBold">Location (Postal Code)</ThemedText>
              <View style={[styles.inputRow, { backgroundColor: inputBgColor }]}>
                <Ionicons name="map-outline" size={20} color={placeholderColor} style={styles.inputIcon} />
                <TextInput
                  value={postalCode}
                  onChangeText={setPostalCode}
                  placeholder="e.g., M5V 3L9"
                  autoCapitalize="characters"
                  style={[styles.input, { color: textColor }]}
                  placeholderTextColor={placeholderColor}
                />
              </View>
              <ThemedText style={styles.helperText}>
                Enter a postal code to update your public meeting center.
              </ThemedText>
            </View>

            <ThemedButton
              title={saving ? "Saving..." : "Save Changes"}
              onPress={handleSave}
              disabled={saving}
              style={styles.saveButton}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: inputBgColor }]} />

          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Account Info
            </ThemedText>
            
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Member Since</ThemedText>
              <ThemedText style={styles.infoValue}>
                {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "N/A"}
              </ThemedText>
            </View>

            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Rating</ThemedText>
              <ThemedText style={styles.infoValue}>
                {profile?.ratingAvg.toFixed(1)} ({profile?.ratingCount} reviews)
              </ThemedText>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: inputBgColor }]} />

          <View style={styles.section}>
            <ThemedButton
              title="Log Out"
              onPress={handleLogout}
              style={styles.logoutButton}
              lightColor="#fff"
              darkColor="#fff"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imageWrapper: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  placeholderImage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIconBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: '#FA2B36',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  changePhotoText: {
    marginTop: 12,
    color: '#FA2B36',
    fontSize: 14,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginTop: 8,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  helperText: {
    fontSize: 12,
    color: "#6b6b6b",
    marginTop: 4,
    marginLeft: 4,
  },
  saveButton: {
    marginTop: 10,
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ccc",
  },
  infoLabel: {
    fontSize: 16,
    color: "#6b6b6b",
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  logoutButton: {
    backgroundColor: "#FF3B30",
  },
});
