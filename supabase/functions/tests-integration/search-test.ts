
import { assertEquals, assert } from "jsr:@std/assert@1";
import { createAuthUser, deleteUser, supabaseAdmin } from "./_test_utils.ts";

const FUNCTION_URL_BASE = "http://localhost/search";

async function createListing(ownerId: string, title: string, desc: string = "desc"): Promise<string> {
    const { data, error } = await supabaseAdmin
        .from('Listing')
        .insert({
            title,
            description: desc,
            status: 'available',
            condition: 'new',
            ownerId: ownerId,
            photoUrls: [],
            attributes: {},
            categoryPath: 'aa.aa-1.aa-1-1',
            publicCenter: "SRID=4326;POINT(-122.4194 37.7749)"
        })
        .select('id')
        .single();
    if (error) throw error;
    return data.id;
}

Deno.test({
    name: "Integration: Search Flow",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../search/index.ts");
        const user = await createAuthUser();
        const ids: string[] = [];

        try {
            // Setup: Create listings
            const uniqueKey = `SearchTest-${Date.now()}`;
            ids.push(await createListing(user.userId, `${uniqueKey} Apple`));
            ids.push(await createListing(user.userId, `${uniqueKey} Banana`));
            ids.push(await createListing(user.userId, `Cherry`, `${uniqueKey} description`));

            // 1. Search by Query
            await t.step("GET /search?q=... - Search by text", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}?q=${uniqueKey}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                // Should find all 3 (2 by title, 1 by description)
                assertEquals(data.length >= 3, true);
                const foundIds = data.map((i: any) => i.id);
                assert(ids.every(id => foundIds.includes(id)));
            });

            // 2. Empty Search
            await t.step("GET /search - Empty query", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200); // Assuming it returns recent or empty array
                const data = await res.json();
                assert(Array.isArray(data));
            });

            // 3. Search with pagination parameters (limit & offset)
            await t.step("GET /search?q=...&limit=&offset=... - Pagination", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}?q=${uniqueKey}&limit=1&offset=1`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
            });

            // 4. Method Not Allowed for /search (non-GET)
            await t.step("POST /search - Method Not Allowed", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 405);
            });

            // 5. Not Found path for search index
            await t.step("GET /search/unknown - Not Found", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/unknown`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 404);
            });

        } finally {
            await deleteUser(user.userId);
            if (ids.length) await supabaseAdmin.from('Listing').delete().in('id', ids);
        }
    }
});

