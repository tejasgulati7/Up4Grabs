
import { assertEquals } from "jsr:@std/assert@1";
import { createAuthUser } from "./_test_utils.ts";

// Test standard 404/Not Found paths for all functions by calling handler directly with non-matching paths.
// This exercises the "return new Response('Not Found', ...)" blocks in index.ts files.

Deno.test({
    name: "Routing: Default 404s for all functions",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const user = await createAuthUser();

        // 1. Users 404
        await t.step("Users: Unknown path -> 404", async () => {
            const { handler } = await import("../users/index.ts");
            const req = new Request("http://localhost/users/unknown/path", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const res = await handler(req);
            const reqBad = new Request("http://localhost/other-service", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const resBad = await handler(reqBad);
            assertEquals(resBad.status, 404);
        });

        // 2. Watchlist 404
        await t.step("Watchlist: Unknown path -> 404", async () => {
            const { handler } = await import("../watchlist/index.ts");
            const req = new Request("http://localhost/other", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const res = await handler(req);
            assertEquals(res.status, 404);
        });

        // 3. Taxonomy 404
        await t.step("Taxonomy: Unknown path -> 404", async () => {
            const { handler } = await import("../taxonomy/index.ts");
            const req = new Request("http://localhost/other", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const res = await handler(req);
            assertEquals(res.status, 404);
        });

        // 4. Search 404
        await t.step("Search: Unknown path -> 404", async () => {
            const { handler } = await import("../search/index.ts");
            const req = new Request("http://localhost/other", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const res = await handler(req);
            assertEquals(res.status, 404);
        });

        // 5. Claims 404
        await t.step("Claims: Unknown path -> 404", async () => {
            const { handler } = await import("../claims/index.ts");
            const req = new Request("http://localhost/other", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const res = await handler(req);
            assertEquals(res.status, 404);
        });

        // 6. Images 404
        await t.step("Images: Unknown path -> 404", async () => {
            const { handler } = await import("../images/index.ts");
            const req = new Request("http://localhost/other", {
                method: "GET",
                headers: { "Authorization": `Bearer ${user.token}` }
            });
            const res = await handler(req);
            assertEquals(res.status, 404);
        });
    }
});

