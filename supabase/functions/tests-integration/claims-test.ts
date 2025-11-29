
import { assertEquals, assertExists } from "jsr:@std/assert@1";
import { createAuthUser, deleteUser, supabaseAdmin } from "./_test_utils.ts";

const FUNCTION_URL_BASE = "http://localhost/claims";

// Helper to create a listing directly in DB
async function createListingInDB(ownerId: string): Promise<string> {
    const { data, error } = await supabaseAdmin
        .from('Listing')
        .insert({
            title: `Claim Test Listing ${Date.now()}`,
            description: 'Test description',
            status: 'available',
            condition: 'new',
            ownerId: ownerId,
            photoUrls: [],
            attributes: {},
            categoryPath: 'aa.aa-1.aa-1-1', // Valid category from previous tests
            publicCenter: "SRID=4326;POINT(-122.4194 37.7749)"
        })
        .select('id')
        .single();

    if (error || !data) {
        throw new Error('Failed to create test listing: ' + error?.message);
    }
    return data.id;
}

Deno.test({
    name: "Integration: Claims Flow",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../claims/index.ts");
        const owner = await createAuthUser();
        const claimer = await createAuthUser();
        let listingId: string;
        let claimId: string;

        try {
            // Setup: Create a listing owned by 'owner'
            listingId = await createListingInDB(owner.userId);

            // 1. Create Claim (POST /claims)
            await t.step("POST /claims - Create Claim", async () => {
                const body = { listingId };
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });

                const res = await handler(req);
                if (res.status !== 201) {
                    console.log("Create Claim Failed:", await res.text());
                }
                assertEquals(res.status, 201);
                const data = await res.json();
                assertExists(data.id);
                assertEquals(data.status, "pending");
                claimId = data.id;
            });

            // 2. Get Claims as Owner (GET /claims?as=owner)
            await t.step("GET /claims?as=owner - List Claims", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}?as=owner`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${owner.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                // data should be { claims: [], count: N }
                assertExists(data.claims);
                const found = data.claims.find((c: any) => c.id === claimId);
                assertExists(found);
            });

            // 3. Get Specific Claim (GET /claims/:id)
            await t.step("GET /claims/:id - Get Claim", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${claimId}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${owner.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.id, claimId);
            });

            // 4. Accept Claim (PATCH /claims/:id)
            await t.step("PATCH /claims/:id - Accept Claim", async () => {
                const body = { status: "accepted" };
                const req = new Request(`${FUNCTION_URL_BASE}/${claimId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${owner.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.status, "accepted");
            });

            // 5. Complete Claim (PATCH /claims/:id)
            await t.step("PATCH /claims/:id - Complete Claim", async () => {
                const body = { status: "completed" };
                const req = new Request(`${FUNCTION_URL_BASE}/${claimId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${owner.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.status, "completed");
            });

        } finally {
            await deleteUser(owner.userId);
            await deleteUser(claimer.userId);
            // Listing should be deleted by cascade or manual cleanup if needed
            if (listingId!) await supabaseAdmin.from('Listing').delete().eq('id', listingId);
        }
    }
});

Deno.test({
    name: "Integration: Claims Edge Cases",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../claims/index.ts");
        const owner = await createAuthUser();
        const claimer = await createAuthUser();
        let listingId: string | undefined;

        try {
            listingId = await createListingInDB(owner.userId);

            // 1. POST /claims - Missing listingId
            await t.step("POST /claims - Missing listingId", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({})
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
                const data = await res.json();
                assertEquals(data.error, "listingId is required");
            });

            // 2. POST /claims - Non-existent listingId
            await t.step("POST /claims - Non-existent listingId", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ listingId: "00000000-0000-0000-0000-000000000000" })
                });
                const res = await handler(req);
                assertEquals(res.status, 404);
                const data = await res.json();
                assertEquals(data.error, "listing not found");
            });

            // 3. POST /claims - Owner cannot claim own listing
            await t.step("POST /claims - Owner cannot claim own listing", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${owner.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ listingId })
                });
                const res = await handler(req);
                assertEquals(res.status, 403);
                const data = await res.json();
                assertEquals(data.error, "owner cannot claim own listing");
            });

            // 4. POST /claims - Duplicate pending claim
            await t.step("POST /claims - Duplicate pending claim", async () => {
                // First claim
                const firstReq = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ listingId })
                });
                const firstRes = await handler(firstReq);
                assertEquals(firstRes.status, 201);
                await firstRes.json();

                // Duplicate claim
                const dupReq = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ listingId })
                });
                const dupRes = await handler(dupReq);
                assertEquals(dupRes.status, 409);
                const data = await dupRes.json();
                assertEquals(data.error, "you already have a pending claim");
            });

            // 5. GET /claims?as=claimer - List as claimer
            await t.step("GET /claims?as=claimer - List Claims", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}?as=claimer`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${claimer.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertExists(data.claims);
            });

            // 6. PATCH /claims/:id - Missing status field
            await t.step("PATCH /claims/:id - Missing status", async () => {
                // Create fresh claim
                const createReq = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ listingId })
                });
                const createRes = await handler(createReq);
                const { id: cid } = await createRes.json();

                const req = new Request(`${FUNCTION_URL_BASE}/${cid}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({})
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
                const data = await res.json();
                assertEquals(data.error, "status is required");
            });

            // 7. PATCH /claims/:id - Invalid JSON
            await t.step("PATCH /claims/:id - Invalid JSON", async () => {
                const createReq = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ listingId })
                });
                const createRes = await handler(createReq);
                const { id: cid } = await createRes.json();

                const req = new Request(`${FUNCTION_URL_BASE}/${cid}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: "invalid json {"
                });
                const res = await handler(req);
                assertEquals(res.status, 400);
            });

            // 8. PATCH /claims/:id - Non-existent claim
            await t.step("PATCH /claims/:id - Non-existent", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/00000000-0000-0000-0000-000000000000`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${claimer.token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status: "accepted" })
                });
                const res = await handler(req);
                assertEquals(res.status, 404);
                const data = await res.json();
                assertEquals(data.error, "not found");
            });

            // 9. DELETE /claims/:id - Non-existent
            await t.step("DELETE /claims/:id - Non-existent", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/00000000-0000-0000-0000-000000000000`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${claimer.token}` }
                });
                const res = await handler(req);
                assertEquals(res.status, 404);
                const data = await res.json();
                assertEquals(data.error, "not found");
            });

        } finally {
            await deleteUser(owner.userId);
            await deleteUser(claimer.userId);
            if (listingId) {
                await supabaseAdmin.from('Listing').delete().eq('id', listingId);
            }
        }
    }
});


