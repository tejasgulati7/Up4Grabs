import { assert, assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const { client, url } = getTestClient();
const base = `${url}/functions/v1/watchlist`;

Deno.test("watchlist: GET without auth -> 401", async () => {
    const res = await fetch(base);
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("watchlist/items: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/items`);
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("watchlist: POST missing keyword -> 500 w/ error message", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(base, {
        method: "POST",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: JSON.stringify({})
    });
    // Handler throws Error('Keyword is required') -> 500
    assertEquals(res.status, 500);
    const body = await res.json();
    assert(typeof body.error === "string");
});

Deno.test("watchlist/items: GET with auth -> 200 (array)", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}/items`, { headers: authHeader(token) });
    assertEquals(res.status, 200);
    const data = await res.json();
    assert(Array.isArray(data));
});


