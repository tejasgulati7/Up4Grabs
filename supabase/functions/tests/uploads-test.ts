import { assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const { client, url } = getTestClient();
const base = `${url}/functions/v1/uploads`;

Deno.test("uploads/photos: GET -> 405", async () => {
    const res = await fetch(`${base}/photos`);
    assertEquals(res.status, 405);
});

Deno.test("uploads/photos: POST without auth -> 401", async () => {
    const res = await fetch(`${base}/photos`, { method: "POST" });
    assertEquals(res.status, 401);
});

Deno.test("uploads/photos: POST non-multipart -> 400", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}/photos`, {
        method: "POST",
        headers: { ...authHeader(token), "Content-Type": "application/json" },
        body: JSON.stringify({})
    });
    assertEquals(res.status, 400);
});


