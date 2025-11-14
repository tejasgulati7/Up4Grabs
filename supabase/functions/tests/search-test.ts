import { assert, assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const { client, url } = getTestClient();
const base = `${url}/functions/v1/search`;

Deno.test("search: GET without auth -> 401", async () => {
    const res = await fetch(base);
    assertEquals(res.status, 401);
    await res.body?.cancel(); // Consume response to prevent memory leak
});

Deno.test("search: GET with auth -> 200 (array)", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}?q=test&limit=5&offset=0`, { headers: authHeader(token) });
    assertEquals(res.status, 200);
    const data = await res.json();
    assert(Array.isArray(data));
});


