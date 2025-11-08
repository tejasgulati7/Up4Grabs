import { assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

// Uses fetch to hit local functions: `${SUPABASE_URL}/functions/v1/users` ...

const { client, url } = getTestClient();
const base = `${url}/functions/v1/users`;

Deno.test("users: OPTIONS returns 204 without auth", async () => {
    const res = await fetch(base, { method: "OPTIONS" });
    assertEquals(res.status, 204);
});

Deno.test("users: GET without auth -> 401", async () => {
    const res = await fetch(base, { method: "GET" });
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("users: GET with auth -> 204", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(base, { method: "GET", headers: authHeader(token) });
    assertEquals(res.status, 204);
});

Deno.test("users/:id: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/some-user-id`, { method: "GET" });
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("users/:id: PATCH invalid JSON -> 400", async () => {
    const { token, userId } = await createAuthUser(client);
    const res = await fetch(`${base}/${userId}`, {
        method: "PATCH",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: "not-json"
    });
    assertEquals(res.status, 400);
    await res.body?.cancel(); // Consume response to prevent memory leak
});


