
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";
import { load } from "jsr:@std/dotenv";

try {
    await load({ envPath: ".env", export: true });
} catch {
    try {
        await load({ envPath: "../.env", export: true });
    } catch {
        // Ignore if not found
    }
}

console.log("SUPABASE_URL in env:", Deno.env.get("SUPABASE_URL"));

export const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
export const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "";
// Also try SUPABASE_SERVICE_KEY which is sometimes used
export const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_KEY") ?? "";

// Use a dummy value if missing to allow imports to proceed, but warn about it.
// This is necessary because some files (like enhanceImage.ts) check env vars at top level.
if (!Deno.env.get("CLOUDINARY_CLOUD_NAME")) {
    console.warn("Missing CLOUDINARY_CLOUD_NAME, setting dummy value for tests");
    Deno.env.set("CLOUDINARY_CLOUD_NAME", "test-cloud");
}

if (!Deno.env.get("GEMINI_API_KEY")) {
    console.warn("Missing GEMINI_API_KEY, setting dummy value for tests");
    Deno.env.set("GEMINI_API_KEY", "test-gemini-key");
}


if (!SUPABASE_URL) console.error("Missing SUPABASE_URL");
if (!SUPABASE_ANON_KEY) console.error("Missing SUPABASE_PUBLISHABLE_KEY or SUPABASE_ANON_KEY");
if (!SERVICE_ROLE_KEY) console.error("Missing SUPABASE_SERVICE_ROLE_KEY");

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) {
    console.error("Missing env vars. Make sure you have .env file or env vars set.");
}

// If keys are missing, validation above logs it.
// Use a placeholder if missing to prevent immediate crash on module load, but it will fail on usage.
export const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY || "placeholder", {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

export async function createAuthUser(): Promise<{ userId: string; token: string; email: string }> {
    const email = `test_${Date.now()}_${Math.random().toString(36).substring(7)}@example.com`;
    const password = "Passw0rd!Passw0rd!";
    const { data, error } = await supabaseAdmin.auth.signUp({ email, password });
    if (error || !data?.session?.access_token || !data.user?.id) {
        throw new Error("Failed to create test user session: " + (error?.message ?? "unknown"));
    }
    return { userId: data.user.id, token: data.session.access_token, email };
}

export async function deleteUser(userId: string) {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) console.error("Failed to delete user:", error);
}

