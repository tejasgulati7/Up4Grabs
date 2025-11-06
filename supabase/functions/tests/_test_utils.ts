
// deno-lint-ignore-file no-explicit-any

import { assert } from "jsr:@std/assert@1";
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";

// Load .env into Deno.env when running with `deno test --allow-all`
import "jsr:@std/dotenv/load";

export type TestClient = {
    client: SupabaseClient;
    url: string;
    anonKey: string;
};

export function getTestClient(): TestClient {
    const url = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
    assert(url.length > 0, "SUPABASE_URL is required in .env for tests");
    assert(
        anonKey.length > 0,
        "SUPABASE_PUBLISHABLE_KEY is required in .env for tests",
    );

    const client = createClient(url, anonKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false,
        },
    });

    return { client, url, anonKey };
}

export function authHeader(token?: string): HeadersInit {
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
}

export async function getServiceAnonToken(): Promise<string> {
    // For local dev, we can create an anon session using a simple signUp/signIn with OTP disabled
    // However, tests that require authorization can also use a service role to create a user and sign a JWT.
    // Here we rely on supabase CLI default anon key for local dev, which allows invoking edge functions.
    return Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
}

// Rate limiting helper to avoid hitting Supabase auth limits
let lastAuthCall = 0;
const MIN_AUTH_DELAY_MS = 150; // Minimum delay between auth calls (150ms = ~6 requests/sec)

async function rateLimit() {
    const now = Date.now();
    const timeSinceLastCall = now - lastAuthCall;
    if (timeSinceLastCall < MIN_AUTH_DELAY_MS) {
        await new Promise(resolve => setTimeout(resolve, MIN_AUTH_DELAY_MS - timeSinceLastCall));
    }
    lastAuthCall = Date.now();
}

export async function createAuthUser(client: SupabaseClient): Promise<{ userId: string; token: string }> {
    await rateLimit(); // Add delay to avoid rate limiting

    // Use `auth.signUp` to create user - with confirmations disabled, we get a session immediately
    const email = `test_${Date.now()}_${Math.random().toString(36).substring(7)}@example.com`;
    const password = "Passw0rd!Passw0rd!";
    const { data, error } = await client.auth.signUp({ email, password });
    if (error || !data?.session?.access_token || !data.user?.id) {
        throw new Error("Failed to create test user session: " + (error?.message ?? "unknown"));
    }
    return { userId: data.user.id, token: data.session.access_token };
}


