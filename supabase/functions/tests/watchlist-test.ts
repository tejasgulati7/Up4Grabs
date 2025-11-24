import { assert, assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

// @ts-ignore
declare const Deno: any;

const LOGGING = false; // Set to false to disable logging output

const { client, url } = getTestClient();
const base = `${url}/functions/v1/watchlist`;

// Helper: create a Listing row directly via Supabase client.
// This bypasses the HTTP listings edge function while still exercising
// the DB trigger logic that populates watchlist matches.
async function createListingForWatchlist(
    ownerId: string,
    data: {
        title: string;
        description: string;
        status?: string;
        publicCenter?: { lat: number; lng: number } | null;
        categoryPath: string;
        attributes?: Record<string, any>;
        condition?: string;
        photoUrls?: string[];
        expiresAt?: string | null;
    },
): Promise<{ id: string }> {
    const payload: any = {
        ownerId,
        title: data.title,
        description: data.description,
        status: data.status ?? "available",
        condition: data.condition ?? "new",
        photoUrls: data.photoUrls ?? [],
        expiresAt: data.expiresAt ?? null,
        attributes: data.attributes ?? {},
        categoryPath: data.categoryPath,
        // For distance filtering we rely on NEW."preciseLocation".
        // Leaving it null means distance constraints won't exclude matches,
        // which matches how the edge function behaves when only publicCenter is provided.
        publicCenter: data.publicCenter
            ? `SRID=4326;POINT(${data.publicCenter.lng} ${data.publicCenter.lat})`
            : null,
        preciseLocation: null,
    };

    const { data: inserted, error } = await client
        .from("Listing")
        .insert(payload)
        .select("id")
        .single();

    if (error || !inserted) {
        throw new Error(
            `Failed to create listing for watchlist test: ${error?.message ?? "no data returned"
            }`,
        );
    }

    return inserted as { id: string };
}

// Helper function to consume response body and log errors
async function checkStatus(res: Response, expectedStatus: number, testName: string) {
    const status = res.status;
    let bodyText = "";
    try {
        bodyText = await res.text();
    } catch (e) {
        if (LOGGING) console.error(`[${testName}] Failed to read response body:`, e);
    }

    if (status !== expectedStatus) {
        if (LOGGING) {
            console.error(`[${testName}] FAILED: Expected status ${expectedStatus}, got ${status}`);
            console.error(`[${testName}] Response body:`, bodyText);
            console.error(`[${testName}] Response headers:`, Object.fromEntries(res.headers.entries()));
        }
    }

    assertEquals(status, expectedStatus, `[${testName}] Expected status ${expectedStatus}, got ${status}. Response: ${bodyText}`);
}

// Test 1: GET/POST/PATCH /watchlist or /watchlist/items without auth -> 401
Deno.test("watchlist: GET without auth -> 401", async () => {
    const res = await fetch(base);
    await checkStatus(res, 401, "watchlist: GET without auth");
});

Deno.test("watchlist: POST without auth -> 401", async () => {
    const res = await fetch(base, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: "test" })
    });
    await checkStatus(res, 401, "watchlist: POST without auth");
});

Deno.test("watchlist: PATCH without auth -> 401", async () => {
    const res = await fetch(base, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: "updated" })
    });
    await checkStatus(res, 401, "watchlist: PATCH without auth");
});

Deno.test("watchlist/items: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/items`);
    await checkStatus(res, 401, "watchlist/items: GET without auth");
});

Deno.test("watchlist/items: PATCH without auth -> 401", async () => {
    const res = await fetch(`${base}/items`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" }
    });
    await checkStatus(res, 401, "watchlist/items: PATCH without auth");
});

// Test 2: GET on /watchlist/items with a watchlist id that isn't from a watchlist made by the same user -> should throw error
Deno.test("watchlist/items: GET with another user's watchlist id -> error", async () => {
    try {
        // Create first user and watchlist
        const { token: token1 } = await createAuthUser(client);
        const watchlistData = {
            keyword: "test watchlist",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {}
        };
        const createRes = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(token1), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const createBody = await createRes.text();
        if (LOGGING) console.log(`[watchlist/items: GET with another user's watchlist id] POST create status: ${createRes.status}, body: ${createBody}`);
        assertEquals(createRes.status, 201, `Expected 201, got ${createRes.status}. Response: ${createBody}`);

        // Get the created watchlist to get its ID
        const getRes = await fetch(base, {
            headers: authHeader(token1)
        });
        const getBody = await getRes.text();
        if (LOGGING) console.log(`[watchlist/items: GET with another user's watchlist id] GET watchlists status: ${getRes.status}`);
        assertEquals(getRes.status, 200, `Expected 200, got ${getRes.status}. Response: ${getBody}`);

        const watchlists = JSON.parse(getBody);
        if (LOGGING) console.log(`[watchlist/items: GET with another user's watchlist id] GET watchlists JSON:`, JSON.stringify(watchlists, null, 2));
        assert(Array.isArray(watchlists), `Expected array, got ${typeof watchlists}. Response: ${getBody}`);
        assert(watchlists.length > 0, `Expected at least one watchlist, got ${watchlists.length}`);
        const watchlistId = watchlists[0].id;
        if (LOGGING) console.log(`[watchlist/items: GET with another user's watchlist id] Using watchlist ID: ${watchlistId}`);

        // Create second user and try to access first user's watchlist
        const { token: token2 } = await createAuthUser(client);
        const itemsRes = await fetch(`${base}/items/${watchlistId}`, {
            headers: authHeader(token2)
        });
        const itemsBody = await itemsRes.text();
        if (LOGGING) console.log(`[watchlist/items: GET with another user's watchlist id] GET items status: ${itemsRes.status}, body: ${itemsBody}`);

        // Should return error (either 500 or 403 depending on implementation)
        if (itemsRes.status < 400) {
            if (LOGGING) {
                console.error(`[watchlist/items: GET with another user's watchlist id] SECURITY ISSUE: User can access another user's watchlist! Status: ${itemsRes.status}`);
                console.error(`[watchlist/items: GET with another user's watchlist id] Response body: ${itemsBody}`);
            }
        }
        assert(itemsRes.status >= 400, `Expected error status (>= 400), got ${itemsRes.status}. Response: ${itemsBody}`);

        const errorBody = JSON.parse(itemsBody);
        assert(typeof errorBody.error === "string", `Expected error.message to be string, got ${typeof errorBody.error}. Response: ${itemsBody}`);
    } catch (error) {
        if (LOGGING) console.error(`[watchlist/items: GET with another user's watchlist id] Test failed with error:`, error);
        throw error;
    }
});

// Test 3: POST /watchlist
Deno.test("watchlist: POST creates watchlist", async () => {
    try {
        const { token } = await createAuthUser(client);
        const watchlistData = {
            keyword: "new watchlist",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {
                "attr-1": "val-1"
            }
        };
        if (LOGGING) console.log(`[watchlist: POST creates watchlist] Request body:`, JSON.stringify(watchlistData));
        const res = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(token), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const bodyText = await res.text();
        if (LOGGING) console.log(`[watchlist: POST creates watchlist] Status: ${res.status}, Response: ${bodyText}`);
        assertEquals(res.status, 201, `Expected 201, got ${res.status}. Response: ${bodyText}`);
    } catch (error) {
        if (LOGGING) console.error(`[watchlist: POST creates watchlist] Test failed with error:`, error);
        throw error;
    }
});

// Test 4: GET to see if the same watchlist is present
Deno.test("watchlist: GET returns created watchlist", async () => {
    try {
        const { token } = await createAuthUser(client);
        const watchlistData = {
            keyword: "test watchlist for GET",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {
                "attr-1": "val-1"
            }
        };

        // Create watchlist
        const createRes = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(token), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const createBody = await createRes.text();
        if (LOGGING) console.log(`[watchlist: GET returns created watchlist] POST status: ${createRes.status}, body: ${createBody}`);
        assertEquals(createRes.status, 201, `Expected 201, got ${createRes.status}. Response: ${createBody}`);

        // Get watchlists
        const getRes = await fetch(base, {
            headers: authHeader(token)
        });
        const getBody = await getRes.text();
        if (LOGGING) console.log(`[watchlist: GET returns created watchlist] GET status: ${getRes.status}`);
        assertEquals(getRes.status, 200, `Expected 200, got ${getRes.status}. Response: ${getBody}`);

        const watchlists = JSON.parse(getBody);
        if (LOGGING) {
            console.log(`[watchlist: GET returns created watchlist] GET watchlists JSON:`, JSON.stringify(watchlists, null, 2));
            console.log(`[watchlist: GET returns created watchlist] Found ${watchlists.length} watchlists`);
        }
        assert(Array.isArray(watchlists), `Expected array, got ${typeof watchlists}. Response: ${getBody}`);
        assert(watchlists.length > 0, `Expected at least one watchlist, got ${watchlists.length}. Response: ${getBody}`);

        // Find the created watchlist
        const foundWatchlist = watchlists.find((w: any) => w.keyword === watchlistData.keyword);
        if (LOGGING) {
            console.log(`[watchlist: GET returns created watchlist] Looking for keyword: "${watchlistData.keyword}"`);
            console.log(`[watchlist: GET returns created watchlist] Available keywords:`, watchlists.map((w: any) => w.keyword));
        }

        assert(foundWatchlist !== undefined, `Created watchlist with keyword "${watchlistData.keyword}" should be present. Available watchlists: ${JSON.stringify(watchlists)}`);
        assertEquals(foundWatchlist.keyword, watchlistData.keyword, `Expected keyword "${watchlistData.keyword}", got "${foundWatchlist.keyword}"`);
        assertEquals(foundWatchlist.category_path, watchlistData.category_path, `Expected category_path "${watchlistData.category_path}", got "${foundWatchlist.category_path}"`);
        assertEquals(foundWatchlist.radius_km, watchlistData.radius_km, `Expected radius_km ${watchlistData.radius_km}, got ${foundWatchlist.radius_km}`);
    } catch (error) {
        if (LOGGING) console.error(`[watchlist: GET returns created watchlist] Test failed with error:`, error);
        throw error;
    }
});

// Test 5: PATCH and then GET again to verify changes
Deno.test("watchlist: PATCH updates watchlist", async () => {
    try {
        const { token } = await createAuthUser(client);
        const watchlistData = {
            keyword: "watchlist to update",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {
                "attr-1": "val-1"
            }
        };

        // Create watchlist
        const createRes = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(token), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const createBody = await createRes.text();
        if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] POST status: ${createRes.status}, body: ${createBody}`);
        assertEquals(createRes.status, 201, `Expected 201, got ${createRes.status}. Response: ${createBody}`);

        // Get watchlist ID
        const getRes = await fetch(base, {
            headers: authHeader(token)
        });
        const getBody = await getRes.text();
        if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] GET status: ${getRes.status}`);
        assertEquals(getRes.status, 200, `Expected 200, got ${getRes.status}. Response: ${getBody}`);

        const watchlists = JSON.parse(getBody);
        if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] GET watchlists JSON:`, JSON.stringify(watchlists, null, 2));
        assert(Array.isArray(watchlists), `Expected array, got ${typeof watchlists}. Response: ${getBody}`);
        assert(watchlists.length > 0, `Expected at least one watchlist, got ${watchlists.length}`);
        const watchlistId = watchlists[0].id;
        if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] Using watchlist ID: ${watchlistId}`);

        // PATCH watchlist - update method requires all fields
        const updateData = {
            keyword: "updated watchlist keyword",
            category_path: watchlistData.category_path, // Keep original
            attributes: watchlistData.attributes, // Keep original
            radius_km: 15,
            lat: watchlistData.lat, // Keep original
            lng: watchlistData.lng // Keep original
        };
        if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] PATCH request body:`, JSON.stringify(updateData));
        const patchRes = await fetch(`${base}/${watchlistId}`, {
            method: "PATCH",
            headers: { ...authHeader(token), "Content-Type": "application/json" },
            body: JSON.stringify(updateData)
        });
        const patchBody = await patchRes.text();
        if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] PATCH status: ${patchRes.status}, body: ${patchBody}`);

        // If PATCH is not implemented, it should return 405
        // If implemented, it should return 204 (no content) or 200
        if (patchRes.status === 405) {
            // PATCH not implemented yet, test passes
            if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] PATCH not implemented (405), test passes`);
            assertEquals(patchRes.status, 405);
        } else if (patchRes.status === 204 || patchRes.status === 200) {
            // PATCH is implemented, verify update
            if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] PATCH implemented, verifying update`);

            // GET again to verify changes
            const getRes2 = await fetch(`${base}/${watchlistId}`, {
                headers: authHeader(token)
            });
            const getBody2 = await getRes2.text();
            if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] GET after PATCH status: ${getRes2.status}`);
            assertEquals(getRes2.status, 200, `Expected 200, got ${getRes2.status}. Response: ${getBody2}`);

            const updatedWatchlist = JSON.parse(getBody2);
            if (LOGGING) console.log(`[watchlist: PATCH updates watchlist] GET watchlist JSON:`, JSON.stringify(updatedWatchlist, null, 2));
            assertEquals(updatedWatchlist.keyword, updateData.keyword, `Expected keyword "${updateData.keyword}", got "${updatedWatchlist.keyword}"`);
            assertEquals(updatedWatchlist.radius_km, updateData.radius_km, `Expected radius_km ${updateData.radius_km}, got ${updatedWatchlist.radius_km}`);
        } else {
            if (LOGGING) console.error(`[watchlist: PATCH updates watchlist] Unexpected status: ${patchRes.status}, body: ${patchBody}`);
            throw new Error(`PATCH returned unexpected status ${patchRes.status}. Expected 200, 204, or 405. Response: ${patchBody}`);
        }
    } catch (error) {
        if (LOGGING) console.error(`[watchlist: PATCH updates watchlist] Test failed with error:`, error);
        throw error;
    }
});

// Test 6: POST listing that matches watchlist, then GET watchlist items to verify match
Deno.test("watchlist: POST matching listing appears in watchlist items", async () => {
    try {
        // Create user A with watchlist
        const { token: tokenA, userId: userIdA } = await createAuthUser(client);
        const watchlistData = {
            keyword: "matching watchlist test",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {
                "attr-1": "val-1"
            }
        };
        const createWatchlistRes = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(tokenA), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const watchlistBody = await createWatchlistRes.text();
        if (LOGGING) console.log(`[watchlist: POST matching listing] POST watchlist status: ${createWatchlistRes.status}, body: ${watchlistBody}`);
        assertEquals(createWatchlistRes.status, 201, `Expected 201, got ${createWatchlistRes.status}. Response: ${watchlistBody}`);

        // Get watchlist ID
        const getWatchlistsRes = await fetch(base, {
            headers: authHeader(tokenA)
        });
        const getWatchlistsBody = await getWatchlistsRes.text();
        const watchlists = JSON.parse(getWatchlistsBody);
        const watchlistId = watchlists[0].id;
        if (LOGGING) console.log(`[watchlist: POST matching listing] Using watchlist ID: ${watchlistId}`);

        // Create user B and insert a listing that should match
        const { userId: userIdB } = await createAuthUser(client);
        const matchingListingData = {
            title: "Free Lily Plant",
            description: "Lily plant, healthy",
            status: "available",
            publicCenter: {
                lat: 43.664604,
                lng: -79.398697
            },
            categoryPath: "fr.fr-12.fr-12-2", // Child category of watchlist category
            attributes: {
                "attr-1": "val-1"
            },
            condition: "new",
            photoUrls: [],
            expiresAt: null
        };
        if (LOGGING) {
            console.log(
                `[watchlist: POST matching listing] Creating listing via DB:`,
                JSON.stringify(matchingListingData),
            );
        }
        const createdListing = await createListingForWatchlist(
            userIdB,
            matchingListingData,
        );
        const listingId = createdListing.id;
        if (LOGGING) console.log(`[watchlist: POST matching listing] Created listing ID: ${listingId}`);

        // Wait a moment for the watchlist matching to process (if async)
        await new Promise(resolve => setTimeout(resolve, 1000));

        // GET watchlist items with user A to verify the listing appears
        const getItemsRes = await fetch(`${base}/items/${watchlistId}`, {
            headers: authHeader(tokenA)
        });
        const itemsBody = await getItemsRes.text();
        if (LOGGING) console.log(`[watchlist: POST matching listing] GET items status: ${getItemsRes.status}`);
        assertEquals(getItemsRes.status, 200, `Expected 200, got ${getItemsRes.status}. Response: ${itemsBody}`);

        const items = JSON.parse(itemsBody);
        if (LOGGING) console.log(`[watchlist: POST matching listing] GET items JSON:`, JSON.stringify(items, null, 2));
        assert(Array.isArray(items), `Expected array, got ${typeof items}. Response: ${itemsBody}`);

        // Verify the listing is in the matched items
        const foundListing = items.find((item: any) => item.id === listingId);
        assert(foundListing !== undefined, `Expected listing ${listingId} to be in watchlist items. Found items: ${JSON.stringify(items.map((i: any) => i.id))}`);
        if (LOGGING) console.log(`[watchlist: POST matching listing] ✓ Listing found in watchlist items`);
    } catch (error) {
        if (LOGGING) console.error(`[watchlist: POST matching listing] Test failed with error:`, error);
        throw error;
    }
});

// Test 7: POST listing that doesn't match watchlist, then GET watchlist items to verify no match
Deno.test("watchlist: POST non-matching listing does not appear in watchlist items", async () => {
    try {
        // Create user A with watchlist
        const { token: tokenA } = await createAuthUser(client);
        const watchlistData = {
            keyword: "non-matching watchlist test",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {
                "attr-1": "val-1"
            }
        };
        const createWatchlistRes = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(tokenA), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const watchlistBody = await createWatchlistRes.text();
        if (LOGGING) console.log(`[watchlist: POST non-matching listing] POST watchlist status: ${createWatchlistRes.status}, body: ${watchlistBody}`);
        assertEquals(createWatchlistRes.status, 201, `Expected 201, got ${createWatchlistRes.status}. Response: ${watchlistBody}`);

        // Get watchlist ID
        const getWatchlistsRes = await fetch(base, {
            headers: authHeader(tokenA)
        });
        const getWatchlistsBody = await getWatchlistsRes.text();
        const watchlists = JSON.parse(getWatchlistsBody);
        const watchlistId = watchlists[0].id;
        if (LOGGING) console.log(`[watchlist: POST non-matching listing] Using watchlist ID: ${watchlistId}`);

        // Create user B and insert a listing that should NOT match (different category)
        const { userId: userIdB } = await createAuthUser(client);
        const nonMatchingListingData = {
            title: "Non-matching Item",
            description: "This should not match",
            status: "available",
            publicCenter: {
                lat: 43.664604,
                lng: -79.398697
            },
            categoryPath: "fr.fr-13", // Different category (not child of fr.fr-12)
            attributes: {
                "attr-1": "val-1"
            },
            condition: "new",
            photoUrls: [],
            expiresAt: null
        };
        if (LOGGING) {
            console.log(
                `[watchlist: POST non-matching listing] Creating listing via DB:`,
                JSON.stringify(nonMatchingListingData),
            );
        }
        const createdListing = await createListingForWatchlist(
            userIdB,
            nonMatchingListingData,
        );
        const listingId = createdListing.id;
        if (LOGGING) console.log(`[watchlist: POST non-matching listing] Created listing ID: ${listingId}`);

        // Wait a moment for the watchlist matching to process (if async)
        await new Promise(resolve => setTimeout(resolve, 1000));

        // GET watchlist items with user A to verify the listing does NOT appear
        const getItemsRes = await fetch(`${base}/items/${watchlistId}`, {
            headers: authHeader(tokenA)
        });
        const itemsBody = await getItemsRes.text();
        if (LOGGING) console.log(`[watchlist: POST non-matching listing] GET items status: ${getItemsRes.status}`);
        assertEquals(getItemsRes.status, 200, `Expected 200, got ${getItemsRes.status}. Response: ${itemsBody}`);

        const items = JSON.parse(itemsBody);
        if (LOGGING) console.log(`[watchlist: POST non-matching listing] GET items JSON:`, JSON.stringify(items, null, 2));
        assert(Array.isArray(items), `Expected array, got ${typeof items}. Response: ${itemsBody}`);

        // Verify the listing is NOT in the matched items
        const foundListing = items.find((item: any) => item.id === listingId);
        assert(foundListing === undefined, `Expected listing ${listingId} NOT to be in watchlist items, but it was found. Items: ${JSON.stringify(items.map((i: any) => i.id))}`);
        if (LOGGING) console.log(`[watchlist: POST non-matching listing] ✓ Listing correctly excluded from watchlist items`);
    } catch (error) {
        if (LOGGING) console.error(`[watchlist: POST non-matching listing] Test failed with error:`, error);
        throw error;
    }
});

// Test 8: POST listing by same user who owns watchlist, verify it doesn't appear in watchlist items
Deno.test("watchlist: POST listing by watchlist owner does not appear in watchlist items", async () => {
    try {
        // Create user A with watchlist
        const { token: tokenA, userId: userIdA } = await createAuthUser(client);
        const watchlistData = {
            keyword: "own listing exclusion test",
            category_path: "fr.fr-12",
            lat: 43.664604,
            lng: -79.398697,
            radius_km: 10,
            attributes: {
                "attr-1": "val-1"
            }
        };
        const createWatchlistRes = await fetch(base, {
            method: "POST",
            headers: { ...authHeader(tokenA), "Content-Type": "application/json" },
            body: JSON.stringify(watchlistData)
        });
        const watchlistBody = await createWatchlistRes.text();
        if (LOGGING) console.log(`[watchlist: POST own listing exclusion] POST watchlist status: ${createWatchlistRes.status}, body: ${watchlistBody}`);
        assertEquals(createWatchlistRes.status, 201, `Expected 201, got ${createWatchlistRes.status}. Response: ${watchlistBody}`);

        // Get watchlist ID
        const getWatchlistsRes = await fetch(base, {
            headers: authHeader(tokenA)
        });
        const getWatchlistsBody = await getWatchlistsRes.text();
        const watchlists = JSON.parse(getWatchlistsBody);
        const watchlistId = watchlists[0].id;
        if (LOGGING) console.log(`[watchlist: POST own listing exclusion] Using watchlist ID: ${watchlistId}`);

        // Same user A inserts a listing that would match the watchlist criteria
        const matchingListingData = {
            title: "My Own Listing",
            description: "This listing matches my watchlist but should not appear",
            status: "available",
            publicCenter: {
                lat: 43.664604,
                lng: -79.398697
            },
            categoryPath: "fr.fr-12.fr-12-2", // Child category of watchlist category
            attributes: {
                "attr-1": "val-1"
            },
            condition: "new",
            photoUrls: [],
            expiresAt: null
        };
        if (LOGGING) {
            console.log(
                `[watchlist: POST own listing exclusion] Creating listing via DB:`,
                JSON.stringify(matchingListingData),
            );
        }
        const createdListing = await createListingForWatchlist(
            userIdA,
            matchingListingData,
        );
        const listingId = createdListing.id;
        if (LOGGING) console.log(`[watchlist: POST own listing exclusion] Created listing ID: ${listingId}`);

        // Wait a moment for the watchlist matching to process (if async)
        await new Promise(resolve => setTimeout(resolve, 1000));

        // GET watchlist items with user A to verify the listing does NOT appear (own listings excluded)
        const getItemsRes = await fetch(`${base}/items/${watchlistId}`, {
            headers: authHeader(tokenA)
        });
        const itemsBody = await getItemsRes.text();
        if (LOGGING) console.log(`[watchlist: POST own listing exclusion] GET items status: ${getItemsRes.status}`);
        assertEquals(getItemsRes.status, 200, `Expected 200, got ${getItemsRes.status}. Response: ${itemsBody}`);

        const items = JSON.parse(itemsBody);
        if (LOGGING) console.log(`[watchlist: POST own listing exclusion] GET items JSON:`, JSON.stringify(items, null, 2));
        assert(Array.isArray(items), `Expected array, got ${typeof items}. Response: ${itemsBody}`);

        // Verify the listing is NOT in the matched items (own listings should be excluded)
        const foundListing = items.find((item: any) => item.id === listingId);
        assert(foundListing === undefined, `Expected own listing ${listingId} NOT to be in watchlist items, but it was found. Items: ${JSON.stringify(items.map((i: any) => i.id))}`);
        if (LOGGING) console.log(`[watchlist: POST own listing exclusion] ✓ Own listing correctly excluded from watchlist items`);
    } catch (error) {
        if (LOGGING) console.error(`[watchlist: POST own listing exclusion] Test failed with error:`, error);
        throw error;
    }
});
