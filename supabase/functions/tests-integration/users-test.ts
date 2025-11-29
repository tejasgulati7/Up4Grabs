
import { assertEquals, assertExists } from "jsr:@std/assert@1";
import { createAuthUser, deleteUser } from "./_test_utils.ts";

const FUNCTION_URL_BASE = "http://localhost/users";

Deno.test({
    name: "Integration: Users Flow",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../users/index.ts");
        const user = await createAuthUser();

        try {
            // 1. Create/Upsert User (POST /users)
            await t.step("POST /users - Create/Sync User", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.id, user.userId);
                assertExists(data.displayName);
            });

            // 2. Get User (GET /users/:id)
            await t.step("GET /users/:id - Get User Profile", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${user.userId}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.id, user.userId);
            });

            // 3. Update User (PATCH /users/:id)
            await t.step("PATCH /users/:id - Update Profile", async () => {
                const body = { displayName: "Integration Updated Name" };
                const req = new Request(`${FUNCTION_URL_BASE}/${user.userId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${user.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.displayName, "Integration Updated Name");
            });

            // 4. Get User Stats (GET /users/:id/stats)
            await t.step("GET /users/:id/stats - Get User Statistics", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${user.userId}/stats`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.userId, user.userId);
                assertExists(data.stats);
                assertEquals(typeof data.stats.listingsPosted, 'number');
                assertEquals(typeof data.stats.activeListings, 'number');
            });

            // 5. Error Case: Get Stats for non-existent user
            await t.step("GET /users/:id/stats - Non-existent User", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/00000000-0000-0000-0000-000000000000/stats`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 404);
            });

            // 6. Base /users GET -> 204 (handleUsers GET branch)
            await t.step("GET /users - Base endpoint", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 204);
            });

            // 7. Unsupported method on /users -> 405
            await t.step("PUT /users - Method Not Allowed", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "PUT",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 405);
            });

            // 8. PATCH /users/:id with no updatable fields -> 400
            await t.step("PATCH /users/:id - No updatable fields", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${user.userId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${user.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ someOtherField: "x" })
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
                const data = await res.json();
                assertEquals(data.error, "no updatable fields provided");
            });

            // 9. PATCH /users/:id with invalid JSON -> 400
            await t.step("PATCH /users/:id - Invalid JSON", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${user.userId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${user.token}`,
                        "Content-Type": "application/json"
                    },
                    body: "invalid json {"
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
            });

        } finally {
            await deleteUser(user.userId);
        }
    }
});

