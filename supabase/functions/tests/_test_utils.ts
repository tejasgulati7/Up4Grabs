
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

export async function createAuthUser(client: SupabaseClient): Promise<{ userId: string; token: string }> {
    // Use `auth.signUp` followed by `auth.signInWithPassword` to get an access_token when local email auth is enabled.
    // Fallback: use a custom JWT from service key if needed. For now, we try password sign-up.
    const email = `test_${Date.now()}@example.com`;
    const password = "Passw0rd!Passw0rd!";
    await client.auth.signUp({ email, password });
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data?.session?.access_token || !data.user?.id) {
        throw new Error("Failed to create test user session: " + (error?.message ?? "unknown"));
    }
    return { userId: data.user.id, token: data.session.access_token };
}


