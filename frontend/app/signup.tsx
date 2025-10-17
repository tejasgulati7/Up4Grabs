import React, { useState } from "react";
import { StyleSheet, View, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import ThemedButton from "./components/themed-button";
import Header from "./components/header";
import { useRouter } from "expo-router";

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    setLoading(true);
    // Placeholder: hook up real signup in future
    setTimeout(() => {
      setLoading(false);
      router.push("/login" as any);
    }, 800);
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.inner}>
          <Header title="Create account" subtitle="Sign up to get started" />

          <ThemedText type="defaultSemiBold">Display name</ThemedText>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="How should we call you?"
            style={styles.input}
            placeholderTextColor="#9aa2a6"
            accessible
            accessibilityLabel="Display name"
          />

          <ThemedText type="defaultSemiBold">City</ThemedText>
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="Your city"
            style={styles.input}
            placeholderTextColor="#9aa2a6"
            accessible
            accessibilityLabel="City"
          />

          <ThemedText type="defaultSemiBold">Email</ThemedText>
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

          <ThemedText type="defaultSemiBold">Password</ThemedText>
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

          <View style={styles.actions}>
            <ThemedButton
              title="Create account"
              loading={loading}
              onPress={handleSignup}
            />

            <ThemedButton
              title="Back to login"
              buttonType={undefined}
              onPress={() => router.push("/login" as any)}
              style={{ marginTop: 12, backgroundColor: "#e6e6e6" }}
            />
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
  input: {
    height: 48,
    backgroundColor: "lightgray",
    paddingHorizontal: 12,
    borderRadius: 8,
    color: "#000",
  },
  actions: {
    marginTop: 18,
  },
});
