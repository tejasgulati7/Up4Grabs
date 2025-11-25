import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

const isWeb = Platform.OS === "web";
const isServer = isWeb && typeof window === "undefined";
const isNative = !isWeb;

// On native (iOS/Android) we use AsyncStorage for persisted auth with auto-refresh.
// On web, in the browser, Supabase falls back to localStorage automatically
// On web, on the server (SSR / build), we avoid touching window or storage.
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: isNative ? AsyncStorage : undefined,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: isWeb && !isServer,
    },
});

export default supabase;
