import { assert, assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const { client, url } = getTestClient();
const base = `${url}/functions/v1/taxonomy`;

Deno.test("taxonomy/categories: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/categories`);
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("taxonomy/attributes: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/attributes`);
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("taxonomy/categories: GET with auth -> 200 (array)", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}/categories?category_path=electronics`, {
        headers: authHeader(token)
    });
    assertEquals(res.status, 200);
    const data = await res.json();
    assert(Array.isArray(data));
});

Deno.test("taxonomy/attributes: missing attribute_ids -> 400", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}/attributes`, { headers: authHeader(token) });
    assertEquals(res.status, 400);
    await res.body?.cancel(); // Consume response to prevent memory leak
});


