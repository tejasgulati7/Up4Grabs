import React from "react";
import {
  StyleSheet,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Pressable,
} from "react-native";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import ThemedButton from "./components/themed-button";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";

export default function Login() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  async function handleLogin() {
    setLoading(true);
    try {
      setFormError(null);
      
      if (!email || !password) {
        setFormError("Please enter both email and password.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      } as any);

      if (error) {
        console.error("Login error:", error);
        
        // Handle specific error types with user-friendly messages
        let errorMessage = "Something went wrong while logging in. Please try again.";
        
        if (error.message.includes("Invalid login credentials")) {
          errorMessage = "Invalid email or password. Please check your credentials and try again.";
        } else if (error.message.includes("Email not confirmed")) {
          errorMessage = "Please check your email and confirm your account before logging in.";
        } else if (error.message.includes("Too many requests")) {
          errorMessage = "Too many login attempts. Please wait a moment before trying again.";
        } else if (error.message.includes("Invalid email")) {
          errorMessage = "Please enter a valid email address.";
        } else if (error.message) {
          // Use the error message from Supabase if it's user-friendly
          errorMessage = error.message;
        }
        
        setFormError(errorMessage);
        setLoading(false);
        return;
      }

      console.log("Login success:", data);
      // store auth toekns in context
      try {
        const session = (data as any)?.session;
        if (session) {
          setAuth({
            accessToken: session.access_token ?? null,
            refreshToken: session.refresh_token ?? null,
          });
        }
      } catch (e) {
        console.warn("could not set auth in context:", e);
      }
      setLoading(false);
      router.push("/" as any);
    } catch (e) {
      console.error("Unexpected login error:", e);
      setFormError("Something went wrong while logging in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.main}>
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
            <ThemedText type="defaultSemiBold">Email</ThemedText>
            <View style={styles.inputRow}>
              <ThemedText style={styles.inputIcon}>✉️</ThemedText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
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
                placeholder="Enter your password"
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
              title="Log In"
              loading={loading}
              disabled={loading || !email || !password}
              onPress={handleLogin}
              style={styles.loginButton}
            />

            <View style={styles.signupRow}>
              <ThemedText type="default">Don't have an account? </ThemedText>
              <Pressable onPress={() => router.push("/signup" as any)}>
                <ThemedText type="link">Sign Up</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    padding: 20,
    gap: 12,
    flex: 1,
  },
  centerColumn: {
    alignItems: "center",
    paddingTop: 36,
    paddingHorizontal: 20,
  },
  main: {
    flex: 1,
    justifyContent: "center",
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
});
