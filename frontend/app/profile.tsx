import * as React from "react";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import ThemedButton from "./components/themed-button";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { supabase, SUPABASE_URL } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";
import * as Location from "expo-location";
import { useRouter } from "expo-router";

type LatLng = { lat: number; lng: number };

function toWKT(center: LatLng | null): string | undefined {
  if (!center) return undefined;
  const { lat, lng } = center;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  return `SRID=4326;POINT(${lng} ${lat})`;
}

export default function Profile() {
  const router = useRouter();
  const { auth, setAuth, clearAuth } = useAuth();

  const [initializing, setInitializing] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [loadingProfile, setLoadingProfile] = React.useState(false);
  const [userId, setUserId] = React.useState<string | null>(null);

  const [displayName, setDisplayName] = React.useState("");
  const [city, setCity] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [pendingCenter, setPendingCenter] = React.useState<LatLng | null>(null);

  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loginLoading, setLoginLoading] = React.useState(false);
  const [logoutLoading, setLogoutLoading] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!mounted) return;
        if (user?.id) {
          setUserId(user.id);
        } else {
          setUserId(null);
        }
      } catch {
        if (!mounted) return;
        setUserId(null);
      } finally {
        if (mounted) setInitializing(false);
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    if (!userId || !auth.accessToken) return;
    let mounted = true;
    const loadProfile = async () => {
      setLoadingProfile(true);
      setError(null);
      setMessage(null);
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/users/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );
        if (!mounted) return;
        if (!res.ok) {
          const text = await res.text();
          setError(text || "Failed to load profile");
          return;
        }
        const data = await res.json();
        if (!mounted) return;
        setDisplayName(data?.displayName ?? "");
        setCity(data?.city ?? "");
      } catch (e) {
        if (!mounted) return;
        setError("Could not load profile. Please try again.");
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    };
    loadProfile();
    return () => {
      mounted = false;
    };
  }, [userId, auth.accessToken]);

  async function handleLogin() {
    setLoginLoading(true);
    setError(null);
    setMessage(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      } as any);
      if (error) {
        setError(error.message || "Login failed");
        setLoginLoading(false);
        return;
      }
      try {
        const session = (data as any)?.session;
        if (session) {
          setAuth({
            accessToken: session.access_token ?? null,
            refreshToken: session.refresh_token ?? null,
          });
        }
      } catch {}
      setLoginLoading(false);
      const { data: userData } = await supabase.auth.getUser();
      setUserId(userData.user?.id ?? null);
      setMessage("Logged in successfully");
    } catch (e) {
      setError("Unexpected error during login");
      setLoginLoading(false);
    }
  }

  async function geocodePostalCode() {
    setError(null);
    setMessage(null);
    try {
      if (!postalCode.trim()) {
        setError("Enter a postal code first");
        return;
      }
      const geoRes = await fetch(
        `https://geocoder.ca/?locate=${encodeURIComponent(postalCode)}&json=1`
      );
      const geoJson = await geoRes.json();
      const latStr = geoJson?.latt;
      const lngStr = geoJson?.longt;
      const lat = typeof latStr === "string" ? parseFloat(latStr) : NaN;
      const lng = typeof lngStr === "string" ? parseFloat(lngStr) : NaN;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        setError("Could not resolve that postal code");
        return;
      }
      setPendingCenter({ lat, lng });
      setMessage("Location set from postal code");
    } catch (e) {
      setError("Failed to geocode postal code");
    }
  }

  async function useCurrentLocation() {
    setError(null);
    setMessage(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setPendingCenter({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      setMessage("Location set from device");
    } catch (e) {
      setError("Failed to get current location");
    }
  }

  async function saveProfile() {
    if (!userId || !auth.accessToken) {
      setError("You must be logged in to save");
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const update: Record<string, any> = {
        displayName: displayName?.trim() || undefined,
        city: city?.trim() || undefined,
      };
      const wkt = toWKT(pendingCenter);
      if (wkt) update.publicCenter = wkt;

      Object.keys(update).forEach((k) => {
        if (update[k] === undefined) delete update[k];
      });

      if (Object.keys(update).length === 0) {
        setMessage("Nothing to update");
        setSaving(false);
        return;
      }

      const res = await fetch(`${SUPABASE_URL}/functions/v1/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.accessToken}`,
        },
        body: JSON.stringify(update),
      });
      if (!res.ok) {
        const text = await res.text();
        setError(text || "Failed to save profile");
        setSaving(false);
        return;
      }
      setMessage("Profile saved");
    } catch (e) {
      setError("Unexpected error while saving");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setError(null);
    setMessage(null);
    setLogoutLoading(true);
    try {
      await supabase.auth.signOut();
    } catch {}
    try {
      clearAuth();
    } catch {}
    setUserId(null);
    setLogoutLoading(false);
    setMessage("Logged out");
  }

  if (initializing) {
    return (
      <ThemedView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ThemedText>Loading…</ThemedText>
      </ThemedView>
    );
  }

  const isAuthed = !!userId;

  return (
    <ThemedView style={{ flex: 1 }}>
      <Header title="Profile" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20, gap: 16 }}
        >
          {isAuthed ? (
            <View style={{ gap: 12 }}>
              <ThemedText type="title">Edit profile</ThemedText>

              <ThemedText type="defaultSemiBold">Display name</ThemedText>
              <View style={styles.inputRow}>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="How should we call you?"
                  style={styles.input}
                  placeholderTextColor="#9aa2a6"
                  accessible
                  accessibilityLabel="Display name"
                />
              </View>

              <ThemedText type="defaultSemiBold">City</ThemedText>
              <View style={styles.inputRow}>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Your city"
                  style={styles.input}
                  placeholderTextColor="#9aa2a6"
                  accessible
                  accessibilityLabel="City"
                />
              </View>

              <ThemedText type="defaultSemiBold">Public center</ThemedText>
              <ThemedText style={{ color: "#6b6b6b" }}>
                Set approximately where you are so we can show nearby listings.
              </ThemedText>

              <View style={{ gap: 8 }}>
                <View style={styles.inputRow}>
                  <TextInput
                    value={postalCode}
                    onChangeText={setPostalCode}
                    placeholder="Postal code (e.g., M5V 3L9)"
                    autoCapitalize="characters"
                    style={styles.input}
                    placeholderTextColor="#9aa2a6"
                    accessible
                    accessibilityLabel="Postal code"
                  />
                </View>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <ThemedButton
                      title="Use postal code"
                      onPress={geocodePostalCode}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedButton
                      title="Use current location"
                      onPress={useCurrentLocation}
                    />
                  </View>
                </View>
                {pendingCenter ? (
                  <ThemedText style={{ color: "#2d6a4f" }}>
                    Pending location: {pendingCenter.lat.toFixed(4)}, {pendingCenter.lng.toFixed(4)}
                  </ThemedText>
                ) : null}
              </View>

              {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}
              {message ? (
                <ThemedText style={styles.success}>{message}</ThemedText>
              ) : null}

              <ThemedButton
                title={saving ? "Saving…" : loadingProfile ? "Loading…" : "Save changes"}
                loading={saving}
                onPress={saveProfile}
                style={{ marginTop: 8 }}
              />

              <ThemedButton
                title={logoutLoading ? "Logging out…" : "Log out"}
                loading={logoutLoading}
                onPress={handleLogout}
                style={{ marginTop: 8 }}
              />
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              <ThemedText type="title">Log in</ThemedText>
              <ThemedText>
                Log in to manage your profile.
              </ThemedText>

              <ThemedText type="defaultSemiBold">Email</ThemedText>
              <View style={styles.inputRow}>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                  placeholderTextColor="#9aa2a6"
                  accessible
                  accessibilityLabel="Email"
                />
              </View>

              <ThemedText type="defaultSemiBold">Password</ThemedText>
              <View style={styles.inputRow}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry
                  style={styles.input}
                  placeholderTextColor="#9aa2a6"
                  accessible
                  accessibilityLabel="Password"
                />
              </View>

              {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}
              {message ? (
                <ThemedText style={styles.success}>{message}</ThemedText>
              ) : null}

              <ThemedButton
                title={loginLoading ? "Logging in…" : "Log in"}
                loading={loginLoading}
                onPress={handleLogin}
                style={{ marginTop: 8 }}
              />

              <View style={{ flexDirection: "row", gap: 6 }}>
                <ThemedText type="default">Don't have an account?</ThemedText>
                <ThemedText
                  type="link"
                  onPress={() => router.push("/signup" as any)}
                >
                  Sign up
                </ThemedText>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f4",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    marginTop: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#000",
  },
  error: {
    color: "#B00020",
    marginTop: 4,
  },
  success: {
    color: "#2d6a4f",
    marginTop: 4,
  },
});
