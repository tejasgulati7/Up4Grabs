import { assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const { client, url } = getTestClient();
const base = `${url}/functions/v1/claims`;

Deno.test("claims: GET without auth -> 401", async () => {
    const res = await fetch(base);
    assertEquals(res.status, 401);
});

Deno.test("claims/:id: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/some-claim-id`);
    assertEquals(res.status, 401);
});

Deno.test("claims: POST missing listingId -> 400", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(base, {
        method: "POST",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: JSON.stringify({})
    });
    assertEquals(res.status, 400);
});


