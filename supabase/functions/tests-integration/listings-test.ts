
import { assertEquals, assertExists } from "jsr:@std/assert@1";
import { createAuthUser, deleteUser, supabaseAdmin } from "./_test_utils.ts";

const FUNCTION_URL_BASE = "http://localhost/listings";

Deno.test({
    name: "Integration: Create and Get Listing",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        // Dynamic import to ensure env vars are loaded
        const { handler } = await import("../listings/index.ts");

        // 1. Setup User
        const { userId, token } = await createAuthUser();

        try {
            // 2. Create Listing via POST
            let listingId: string;
            await t.step("POST /listings - Create Listing", async () => {
                const body = {
                    title: "Integration Test Listing",
                    description: "Created via handler integration test",
                    categoryPath: "aa.aa-1.aa-1-1",
                    attributes: { "attr-1": "val-2" }, // Blue
                    status: "available",
                    condition: "new",
                    publicCenter: { lng: -122.4194, lat: 37.7749 }
                };

                const req = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });

                const res = await handler(req);
                assertEquals(res.status, 201);
                const data = await res.json();
                assertExists(data.id);
                assertEquals(data.title, body.title);
                listingId = data.id;
            });

            // 3. Get Listing via GET /listings/:id
            await t.step("GET /listings/:id - Retrieve Listing", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${listingId}`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.id, listingId);
                assertEquals(data.ownerId, userId);
            });

            // 4. Get All Listings via GET /listings (Verify it contains ours)
            await t.step("GET /listings - List All", async () => {
                const req = new Request(FUNCTION_URL_BASE, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertExists(data.length);
                const found = data.find((l: any) => l.id === listingId);
                assertExists(found);
            });

            // 5. Update Listing via PATCH
            await t.step("PATCH /listings/:id - Update Listing", async () => {
                const updateBody = { title: "Updated Integration Title" };
                const req = new Request(`${FUNCTION_URL_BASE}/${listingId}`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(updateBody)
                });

                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertEquals(data.title, "Updated Integration Title");
            });

            // 6. Get Listings By Owner
            await t.step("GET /listings?ownerId=:id - Get By Owner", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}?ownerId=${userId}`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                assertExists(data.length);
                const found = data.find((l: any) => l.id === listingId);
                assertExists(found);
            });

            // 7. Delete Listing
            await t.step("DELETE /listings/:id - Delete Listing", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/${listingId}`, {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const res = await handler(req);
                assertEquals(res.status, 200);

                // Verify deletion
                const reqGet = new Request(`${FUNCTION_URL_BASE}/${listingId}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const resGet = await handler(reqGet);
                assertEquals(resGet.status, 404);
            });

            // 8. Error Case: Update Listing - Unauthorized
            await t.step("PATCH /listings/:id - Unauthorized Update", async () => {
                // Create another user who is not the owner
                const otherUser = await createAuthUser();
                try {
                    // We need a valid listing first since we deleted the main one
                    const body = {
                        title: "Temp Listing",
                        categoryPath: "aa.aa-1.aa-1-1",
                        attributes: { "attr-1": "val-2" },
                    };
                    const createReq = new Request(FUNCTION_URL_BASE, {
                        method: "POST",
                        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
                        body: JSON.stringify(body),
                    });
                    const createRes = await handler(createReq);
                    assertEquals(createRes.status, 201);
                    const { id: tempId } = await createRes.json();

                    const req = new Request(`${FUNCTION_URL_BASE}/${tempId}`, {
                        method: "PATCH",
                        headers: {
                            "Authorization": `Bearer ${otherUser.token}`,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ title: "Hacked Title" })
                    });
                    const res = await handler(req);
                    // RLS might hide the listing entirely (404/500 "not found") OR show it but forbid update (Unauthorized)
                    // Both are acceptable security outcomes for this test, but we want to know which one.
                    if (res.status === 500) {
                        const data = await res.json();
                        if (data.error === "Listing not found") {
                            console.log("Note: Listing hidden by RLS (good)");
                            assertEquals(data.error, "Listing not found");
                        } else {
                            assertEquals(data.error, "Unauthorized");
                        }
                    } else {
                        // Unexpected
                        assertEquals(res.status, 500);
                    }

                    // Cleanup temp listing
                    const delReq = new Request(`${FUNCTION_URL_BASE}/${tempId}`, {
                        method: "DELETE",
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    await handler(delReq);
                } finally {
                    await deleteUser(otherUser.userId);
                }
            });

            // 9. Error Case: Update Listing - Not Found
            await t.step("PATCH /listings/:id - Update Non-existent", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/00000000-0000-0000-0000-000000000000`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ title: "Ghost" })
                });
                const res = await handler(req);
                assertEquals(res.status, 500); // Handler throws Error('Listing not found')
                const data = await res.json();
                assertEquals(data.error, "Listing not found");
            });

            // 10. Error Case: Delete Listing - Unauthorized
            await t.step("DELETE /listings/:id - Unauthorized Delete", async () => {
                // Create a new listing owned by user
                const body = {
                    title: "To Delete Unauthorized",
                    categoryPath: "aa.aa-1.aa-1-1",
                    attributes: { "attr-1": "val-2" },
                };
                const createReq = new Request(FUNCTION_URL_BASE, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
                    body: JSON.stringify(body)
                });
                const createRes = await handler(createReq);
                assertEquals(createRes.status, 201);
                const { id: tempId } = await createRes.json();

                const otherUser = await createAuthUser();
                try {
                    const req = new Request(`${FUNCTION_URL_BASE}/${tempId}`, {
                        method: "DELETE",
                        headers: { "Authorization": `Bearer ${otherUser.token}` }
                    });
                    const res = await handler(req);
                    // Similar to update, might be "Listing not found" or "Unauthorized"
                    assertEquals(res.status, 500);
                    const data = await res.json();
                    if (data.error !== "Unauthorized" && data.error !== "Listing not found") {
                        assertEquals(data.error, "Unauthorized"); // Force fail with clear message
                    }
                } finally {
                    await deleteUser(otherUser.userId);
                    // Clean up
                    const delReq = new Request(`${FUNCTION_URL_BASE}/${tempId}`, {
                        method: "DELETE",
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    await handler(delReq);
                }
            });

        } finally {
            // Cleanup
            await deleteUser(userId);
            // Also delete listing? User cascade should handle it if configured, otherwise manual.
            // Assuming cascade or manual cleanup.
            // For now, let's manual delete listing just in case to keep DB clean
            // But we don't have listingId in finally scope easily unless we lift var.
        }
    }
});

Deno.test({
    name: "Integration: Nearby Listings",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        const { handler } = await import("../listings/index.ts");
        const { userId, token } = await createAuthUser();
        try {
            // Set user location directly in DB for this test
            // WKT for SF: POINT(-122.4194 37.7749)
            const sfWkt = "SRID=4326;POINT(-122.4194 37.7749)";
            await supabaseAdmin.from("User").update({ publicCenter: sfWkt }).eq("id", userId);

            // Create a listing nearby
            const body = {
                title: "Nearby Listing",
                categoryPath: "aa.aa-1.aa-1-1",
                attributes: { "attr-1": "val-2" },
                publicCenter: { lng: -122.4194, lat: 37.7749 }
            };

            const reqCreate = new Request(FUNCTION_URL_BASE, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            await handler(reqCreate);

            await t.step("GET /listings/nearby", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/nearby?radius=10`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}` }
                });

                const res = await handler(req);
                if (res.status !== 200) {
                    console.log(await res.text());
                }
                assertEquals(res.status, 200);
                const data = await res.json();
                // Should find at least the one we created
                const found = data.find((l: any) => l.title === "Nearby Listing");
                assertExists(found);
                assertExists(found.distance);
            });

            await t.step("GET /listings/recent", async () => {
                const req = new Request(`${FUNCTION_URL_BASE}/recent?radius=10`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}` }
                });

                const res = await handler(req);
                assertEquals(res.status, 200);
                const data = await res.json();
                // Should find the one we created
                const found = data.find((l: any) => l.title === "Nearby Listing");
                assertExists(found);
            });

        } finally {
            await deleteUser(userId);
        }
    }
});
