import { assertEquals } from "jsr:@std/assert@1";

const USERS_BASE = "http://localhost/users";

Deno.test({
    name: "Auth: Missing and Invalid Authorization Headers",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../users/index.ts");

        // 1. Missing Authorization header
        await t.step("Missing Authorization header -> 401", async () => {
            const req = new Request(USERS_BASE, {
                method: "GET",
            });
            const res = await handler(req);
            assertEquals(res.status, 401);
            const data = await res.json();
            assertEquals(data.error, "Missing Authorization header");
        });

        // 2. Invalid bearer token
        await t.step("Invalid bearer token -> 401", async () => {
            const req = new Request(USERS_BASE, {
                method: "GET",
                headers: {
                    "Authorization": "Bearer invalid-token",
                },
            });
            const res = await handler(req);
            assertEquals(res.status, 401);
            const data = await res.json();
            assertEquals(data.error, "Invalid token");
        });
    },
});


