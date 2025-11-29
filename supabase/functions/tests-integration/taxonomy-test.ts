
import { assertEquals, assert } from "jsr:@std/assert@1";
import { createAuthUser, deleteUser } from "./_test_utils.ts";

const FUNCTION_URL_BASE = "http://localhost/taxonomy";

Deno.test({
    name: "Integration: Taxonomy Flow",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../taxonomy/index.ts");
        const user = await createAuthUser();

        try {
            // 1. Get Categories
            await t.step("GET /taxonomy/categories - List Categories", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/categories`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                assert(data.length > 0);
                // Check structure
                assert(data[0].category_path);
                assert(data[0].category_name);
            });

            // 2. Get Specific Category Path (Subcategories)
            await t.step("GET /taxonomy/categories?category_path=... - Subcategories", async () => {
                // 'aa' is a top-level category. Asking for it should return its children (e.g., 'aa.aa-1')
                const req = new Request(`${FUNCTION_URL_BASE}/categories?category_path=aa`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                // Should return subcategories, not the parent itself
                // Based on seed: aa-1 path is aa.aa-1
                const found = data.find((c: any) => c.category_path.startsWith('aa.'));
                assert(found, "Should return subcategories for 'aa'");
            });

            // 3. Get Attributes
            await t.step("GET /taxonomy/attributes?attribute_ids=... - Get Attributes", async () => {
                // Use 'attr-1' (Color) which we know exists
                const req = new Request(`${FUNCTION_URL_BASE}/attributes?attribute_ids=attr-1`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                assert(data.length > 0);
                assertEquals(data[0].attribute_id, 'attr-1');
                assert(data[0].values.length > 0);
            });

            // 4. Error: Missing attribute_ids
            await t.step("GET /taxonomy/attributes without attribute_ids -> 400", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/attributes`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
                const data = await res.json();
                assertEquals(data.error, "attribute_ids parameter is required");
            });

            // 5. Error: Empty attribute_ids list
            await t.step("GET /taxonomy/attributes?attribute_ids=, -> 400", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/attributes?attribute_ids=,`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
                const data = await res.json();
                assertEquals(data.error, "attribute_ids list cannot be empty");
            });

            // 6. Method Not Allowed on /taxonomy/categories
            await t.step("POST /taxonomy/categories - Method Not Allowed", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/categories`, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 405);
            });

            // 7. Method Not Allowed on /taxonomy/attributes
            await t.step("POST /taxonomy/attributes - Method Not Allowed", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/attributes`, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 405);
            });

            // 8. Not Found for unknown taxonomy path
            await t.step("GET /taxonomy/unknown - Not Found", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/unknown`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 404);
            });

        } finally {
            await deleteUser(user.userId);
        }
    }
});

