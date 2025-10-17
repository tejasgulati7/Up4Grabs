import React, { useState } from "react";
import { StyleSheet, View, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import ThemedButton from "./components/themed-button";
import Header from "./components/header";
import { useRouter } from "expo-router";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    // Placeholder: hook up real auth in future
    setTimeout(() => {
      setLoading(false);
      router.push("/" as any);
    }, 700);
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.inner}>
          <Header title="Welcome back" subtitle="Login to your account" />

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
            placeholder="Password"
            secureTextEntry
            style={styles.input}
            placeholderTextColor="#9aa2a6"
            accessible
            accessibilityLabel="Password"
          />

          <View style={styles.actions}>
            <ThemedButton
              title="Log in"
              loading={loading}
              onPress={handleLogin}
            />

            <ThemedButton
              title="Sign up"
              buttonType={undefined}
              onPress={() => router.push("/signup" as any)}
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
