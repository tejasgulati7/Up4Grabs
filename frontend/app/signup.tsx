import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Pressable,
  ScrollView,
} from "react-native";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import ThemedButton from "./components/themed-button";
import AddressAutocomplete from "./components/posting/address-autocomplete";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";
import { useLocation } from "./hooks/use-location";
import { getCountryFromCity } from "./utils/city-to-country";

export default function Signup() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const {
    location,
    loading: locationLoading,
    error: locationError,
  } = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [manualCoordinates, setManualCoordinates] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [countryCode, setCountryCode] = useState<string>("ca");

  // Auto-fill city when location with city is available
  useEffect(() => {
    if (location?.city && !city) {
      setCity(location.city);
    }
  }, [location?.city, city]);

  // Determine country code from city for address autocomplete
  useEffect(() => {
    const fetchCountryCode = async () => {
      const cityToUse = city || location?.city;
      if (cityToUse) {
        const code = await getCountryFromCity(cityToUse);
        setCountryCode(code || "ca");
      }
    };
    fetchCountryCode();
  }, [city, location?.city]);

  async function handleSignup() {
    setLoading(true);
    try {
      setFormError(null);
      if (!email || !password || !city || !displayName) {
        setFormError("Please fill out all fields.");
        setLoading(false);
        return;
      }

      // Use detected location if available, otherwise use manually selected coordinates
      const lat = location?.latitude ?? manualCoordinates?.lat ?? 0;
      const lng = location?.longitude ?? manualCoordinates?.lng ?? 0;

      if (lat === 0 && lng === 0) {
        setFormError(
          "Please select your city from the dropdown to set your location."
        );
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            displayName,
            city,
            publicCenter: { lat, lng },
          },
        },
      } as any);

      if (error) {
        console.error("Signup error:", error);

        // Handle specific error types with user-friendly messages
        let errorMessage =
          "Something went wrong while signing up. Please try again.";

        if (
          error.message.includes("Password should be at least 6 characters")
        ) {
          errorMessage = "Password must be at least 6 characters long.";
        } else if (error.message.includes("User already registered")) {
          errorMessage =
            "An account with this email already exists. Please try logging in instead.";
        } else if (error.message.includes("Invalid email")) {
          errorMessage = "Please enter a valid email address.";
        } else if (error.message.includes("signup is disabled")) {
          errorMessage =
            "Account registration is currently disabled. Please try again later.";
        } else if (error.message) {
          // Use the error message from Supabase if it's user-friendly
          errorMessage = error.message;
        }

        setFormError(errorMessage);
        setLoading(false);
        return;
      }

      console.log("Signup success:", data);
      // If Supabase returned a session (authed), store tokens in context
      try {
        const session = (data as any)?.session;
        if (session) {
          setAuth({
            accessToken: session.access_token ?? null,
            refreshToken: session.refresh_token ?? null,
          });
        }
      } catch (e) {
        console.warn("could not set auth in context after signup:", e);
      }
      setLoading(false);
      router.push("/" as any);
    } catch (e) {
      console.error("Unexpected signup error:", e);
      setFormError("Something went wrong while signing up. Please try again.");
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.centerColumn}>
            <Image
              source={require("../assets/images/icon.png")}
              style={styles.logo}
              resizeMode="contain"
            />

            <ThemedText type="title" style={styles.appTitle}>
              Up4grabs
            </ThemedText>
            <ThemedText type="default" style={styles.subtitle}>
              Find it. Claim it. Free.
            </ThemedText>
          </View>

          <View style={styles.form}>
            <ThemedText type="defaultSemiBold">Display name</ThemedText>
            <View style={styles.inputRow}>
              <ThemedText style={styles.inputIcon}>👤</ThemedText>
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

            {/* Only show city input if location is not detected */}
            {!location?.city && (
              <>
                <ThemedText type="defaultSemiBold">City</ThemedText>
                <AddressAutocomplete
                  value={city}
                  placeholder="Search for your city"
                  disableDarkMode={true}
                  countryCode={countryCode}
                  onAddressSelect={(address, lat, lon) => {
                    // Extract city name from the address
                    const cityName = address.split(",")[0].trim();
                    setCity(cityName);
                    setManualCoordinates({ lat, lng: lon });
                  }}
                />
              </>
            )}

            {locationError && (
              <ThemedText style={styles.locationError}>
                ⚠️ {locationError}. Please search and select your city from the
                dropdown above.
              </ThemedText>
            )}
            {locationLoading && (
              <ThemedText style={styles.locationInfo}>
                📍 Detecting your city...
              </ThemedText>
            )}
            {location?.city && !locationLoading && (
              <ThemedText style={styles.locationSuccess}>
                ✓ Location detected: {location.city}
              </ThemedText>
            )}

            <ThemedText type="defaultSemiBold">Email</ThemedText>
            <View style={styles.inputRow}>
              <ThemedText style={styles.inputIcon}>✉️</ThemedText>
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
              <ThemedText style={styles.inputIcon}>🔒</ThemedText>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Choose a password"
                secureTextEntry
                style={styles.input}
                placeholderTextColor="#9aa2a6"
                accessible
                accessibilityLabel="Password"
              />
            </View>
          </View>

          <View style={styles.footer}>
            {formError ? (
              <ThemedText style={styles.error}>{formError}</ThemedText>
            ) : null}
            <ThemedButton
              title="Create account"
              loading={loading || locationLoading}
              disabled={
                loading ||
                locationLoading ||
                !email ||
                !password ||
                !city ||
                !displayName ||
                (!location && !manualCoordinates)
              }
              onPress={handleSignup}
              style={styles.loginButton}
            />

            <View style={styles.signupRow}>
              <ThemedText type="default">Already have an account? </ThemedText>
              <Pressable onPress={() => router.push("/login" as any)}>
                <ThemedText type="link">Log in</ThemedText>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    minHeight: "100%",
    paddingVertical: 20,
  },
  centerColumn: {
    alignItems: "center",
    paddingTop: 36,
    paddingHorizontal: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 18,
    marginBottom: 12,
  },
  appTitle: {
    marginTop: 6,
    textAlign: "center",
    fontSize: 28,
  },
  subtitle: {
    textAlign: "center",
    marginTop: 6,
    color: "#6b6b6b",
    fontSize: 16,
  },
  form: {
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f4",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    marginTop: 8,
  },
  inputIcon: {
    marginRight: 8,
    fontSize: 18,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#000",
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 24,
  },
  loginButton: {
    borderRadius: 12,
    backgroundColor: "#e14b44",
  },
  signupRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  error: {
    color: "#B00020",
    marginBottom: 12,
    textAlign: "center",
  },
  locationError: {
    color: "#B00020",
    fontSize: 14,
    marginTop: 8,
  },
  locationInfo: {
    color: "#6b6b6b",
    fontSize: 14,
    marginTop: 8,
  },
  locationSuccess: {
    color: "#16a34a",
    fontSize: 14,
    marginTop: 8,
  },
});
