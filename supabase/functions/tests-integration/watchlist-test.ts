
import { assertEquals, assert, assertExists } from "jsr:@std/assert@1";
import { createAuthUser, deleteUser, supabaseAdmin } from "./_test_utils.ts";

const FUNCTION_URL_BASE = "http://localhost/watchlist";

// Create listing directly for testing watchlist matches
async function createListingInDB(ownerId: string, title: string, categoryPath: string = 'aa.aa-1.aa-1-1'): Promise<string> {
    const { data, error } = await supabaseAdmin
        .from('Listing')
        .insert({
            title,
            description: 'Watchlist Match Test',
            status: 'available',
            condition: 'new',
            ownerId: ownerId,
            photoUrls: [],
            attributes: { "attr-1": "val-2" }, // Blue
            categoryPath: categoryPath,
            publicCenter: "SRID=4326;POINT(-122.4194 37.7749)"
        })
        .select('id')
        .single();
    if (error) throw error;
    return data.id;
}

Deno.test({
    name: "Integration: Watchlist Flow",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../watchlist/index.ts");
        const user = await createAuthUser();
        const otherUser = await createAuthUser();
        let watchlistId: string;
        let listingId: string;

        try {
            // 1. Create Watchlist (POST /watchlist)
            await t.step("POST /watchlist - Create Watchlist", async () => {
                const body = {
                    keyword: "Integration Watch",
                    category_path: "aa.aa-1.aa-1-1",
                    lat: 37.7749,
                    lng: -122.4194,
                    radius_km: 10,
                    attributes: { "attr-1": "val-2" }
                };
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${user.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });
                const res = await handler(req);
                assertEquals(res.status, 201);
                const data = await res.json();
                assertExists(data.id);
                watchlistId = data.id;
            });

            // 2. Get Watchlists (GET /watchlist)
            await t.step("GET /watchlist - List Watchlists", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                const found = data.find((w: any) => w.id === watchlistId);
                assertExists(found);
            });

            // 3. Check Watchlist Items (Match Logic)
            // Create a matching listing by another user
            listingId = await createListingInDB(otherUser.userId, "Integration Watch Item");

            // Give DB trigger time to run (async)
            await new Promise(r => setTimeout(r, 1000));

            await t.step("GET /watchlist/items/:id - Check Matches", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/items/${watchlistId}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                const found = data.find((i: any) => i.id === listingId);
                assertExists(found, "Matching listing should appear in watchlist items");
            });


            // 4. Update Watchlist (PATCH /watchlist/:id)
            await t.step("PATCH /watchlist/:id - Update Watchlist", async () => {
                const body = {
                    keyword: "Updated Keyword",
                    radius_km: 50,
                    category_path: "aa.aa-1.aa-1-1",
                    attributes: { "attr-1": "val-2" },
                    lat: 37.7749, // Also required by backend
                    lng: -122.4194
                };
                const req = new Request(`${FUNCTION_URL_BASE}/${watchlistId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${user.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });
                const res = await handler(req);
                if (res.status !== 204) {
                    console.log("PATCH Watchlist Failed:", await res.text());
                }
                assertEquals(res.status, 204);

                // Verify update
                const reqGet = new Request(`${FUNCTION_URL_BASE}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const resGet = await handler(reqGet);
                const data = await resGet.json();
                const updated = data.find((w: any) => w.id === watchlistId);
                assertEquals(updated.keyword, "Updated Keyword");
                assertEquals(updated.radius_km, 50);
            });

            // 5. Get Watchlist Items - All (GET /watchlist/items)
            await t.step("GET /watchlist/items - All Matches", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/items`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assert(Array.isArray(data));
                // Should contain at least the listing created earlier
                const found = data.find((i: any) => i.id === listingId);
                assertExists(found);
            });

            // 6. Error Case: Access another user's watchlist items
            await t.step("GET /watchlist/items/:id - Unauthorized Access", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/items/${watchlistId}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${otherUser.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 403);
            });

            // 7. Delete Watchlist (DELETE /watchlist/:id)
            await t.step("DELETE /watchlist/:id - Delete Watchlist", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${watchlistId}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 204);

                // Verify deletion
                const reqGet = new Request(`${FUNCTION_URL_BASE}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const resGet = await handler(reqGet);
                const data = await resGet.json();
                const found = data.find((w: any) => w.id === watchlistId);
                assertEquals(found, undefined);
            });

            // 8. Error: PATCH /watchlist without id -> 400
            await t.step("PATCH /watchlist - Missing ID", async () => {
                const body = {
                    keyword: "No ID",
                    radius_km: 10,
                    category_path: "aa.aa-1.aa-1-1",
                    attributes: { "attr-1": "val-2" },
                    lat: 37.7749,
                    lng: -122.4194
                };
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${user.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
            });

            // 9. Error: DELETE /watchlist without id -> 400
            await t.step("DELETE /watchlist - Missing ID", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
            });

            // 10. Method Not Allowed for /watchlist/items (non-GET)
            await t.step("POST /watchlist/items - Method Not Allowed", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/items`, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${user.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 405);
            });

        } finally {
            await deleteUser(user.userId);
            await deleteUser(otherUser.userId);
            if (listingId!) await supabaseAdmin.from('Listing').delete().eq('id', listingId);
            if (watchlistId!) await supabaseAdmin.from('watchlist').delete().eq('id', watchlistId);
        }
    }
});

