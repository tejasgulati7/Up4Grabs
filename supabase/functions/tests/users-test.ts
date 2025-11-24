import { assertEquals, assertExists } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

// Uses fetch to hit local functions: `${SUPABASE_URL}/functions/v1/users` ...

const { client, url } = getTestClient();
const base = `${url}/functions/v1/users`;

Deno.test("users: POST create/upsert user -> 200 returns user record", async () => {
    const { token, userId } = await createAuthUser(client);
    const res = await fetch(base, {
        method: "POST",
        headers: { ...authHeader(token) }
    });
    assertEquals(res.status, 200);
    const data = await res.json();
    assertEquals(data.id, userId);
    assertExists(data.displayName);
    assertEquals(data.role, "user");
    assertEquals(data.ratingAvg, 0);
    assertEquals(data.ratingCount, 0);
    assertExists(data.createdAt);
});

Deno.test("users: POST is idempotent (upsert) -> 200 with same id", async () => {
    const { token, userId } = await createAuthUser(client);
    const res1 = await fetch(base, { method: "POST", headers: { ...authHeader(token) } });
    assertEquals(res1.status, 200);
    const d1 = await res1.json();
    const res2 = await fetch(base, { method: "POST", headers: { ...authHeader(token) } });
    assertEquals(res2.status, 200);
    const d2 = await res2.json();
    assertEquals(d1.id, userId);
    assertEquals(d2.id, userId);
});

Deno.test("users/:id: GET existing user -> 200 returns record", async () => {
    const { token, userId } = await createAuthUser(client);
    // Ensure record exists
    const setupRes = await fetch(base, { method: "POST", headers: { ...authHeader(token) } });
    await setupRes.text();
    const res = await fetch(`${base}/${userId}`, {
        method: "GET",
        headers: authHeader(token)
    });
    assertEquals(res.status, 200);
    const data = await res.json();
    assertEquals(data.id, userId);
});

Deno.test("users/:id: GET non-existent -> 404", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}/00000000-0000-0000-0000-000000000000`, {
        method: "GET",
        headers: authHeader(token)
    });
    assertEquals(res.status, 404);
    const data = await res.json();
    assertEquals(data.error, "not found");
});

Deno.test("users/:id: PATCH with allowed fields -> 200 updates record", async () => {
    const { token, userId } = await createAuthUser(client);
    // Ensure record exists
    const setupRes = await fetch(base, { method: "POST", headers: { ...authHeader(token) } });
    await setupRes.text();
    const res = await fetch(`${base}/${userId}`, {
        method: "PATCH",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: "Updated Name", city: "Toronto" })
    });
    assertEquals(res.status, 200);
    const data = await res.json();
    assertEquals(data.id, userId);
    assertEquals(data.displayName, "Updated Name");
    assertEquals(data.city, "Toronto");
});

Deno.test("users/:id: PATCH with no updatable fields -> 400", async () => {
    const { token, userId } = await createAuthUser(client);
    // Ensure record exists
    const setupRes = await fetch(base, { method: "POST", headers: { ...authHeader(token) } });
    await setupRes.text();
    const res = await fetch(`${base}/${userId}`, {
        method: "PATCH",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: JSON.stringify({ foo: "bar" })
    });
    assertEquals(res.status, 400);
    const data = await res.json();
    assertEquals(data.error, "no updatable fields provided");
});

Deno.test("users/:id: PATCH non-existent -> 404", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}/00000000-0000-0000-0000-000000000000`, {
        method: "PATCH",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: "Someone" })
    });
    assertEquals(res.status, 404);
    const data = await res.json();
    assertEquals(data.error, "not found");
});

Deno.test("users: Unsupported HTTP method PUT -> 405", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(base, {
        method: "PUT",
        headers: authHeader(token)
    });
    await res.text();
    assertEquals(res.status, 405);
});

Deno.test("users/:id: Unsupported HTTP method DELETE -> 405", async () => {
    const { token, userId } = await createAuthUser(client);
    const res = await fetch(`${base}/${userId}`, {
        method: "DELETE",
        headers: authHeader(token)
    });
    await res.text();
    assertEquals(res.status, 405);
});