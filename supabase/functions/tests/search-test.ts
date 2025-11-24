import { assert, assertEquals, assertExists } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const { client, url } = getTestClient();
const base = `${url}/functions/v1/search`;

Deno.test("search: GET without auth -> 401", async () => {
    const res = await fetch(base);
    await res.text();
    assertEquals(res.status, 401);
});

Deno.test("search: GET with auth -> 200 (array)", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(`${base}?q=test&limit=5&offset=0`, { headers: authHeader(token) });
    assertEquals(res.status, 200);
    const data = await res.json();
    assert(Array.isArray(data));
});

// ============================================================================
// Additional comprehensive tests
// ============================================================================

async function createSearchTestListing(ownerId: string, overrides: Partial<{
    title: string;
    description: string;
    status: string;
    categoryPath: string;
}> = {}): Promise<string> {
    const payload = {
        title: overrides.title ?? `Search Test ${Date.now()}`,
        description: overrides.description ?? 'Desc',
        status: overrides.status ?? 'available',
        ownerId,
        photoUrls: [],
        attributes: {},
        categoryPath: overrides.categoryPath ?? 'search.test'
    };
    const { data, error } = await client.from('Listing').insert(payload).select('id').single();
    if (error || !data) {
        throw new Error('Failed to create listing for search tests: ' + error?.message);
    }
    return data.id;
}

Deno.test("search: OPTIONS returns 204 without auth", async () => {
    const res = await fetch(base, { method: "OPTIONS" });
    await res.text();
    assertEquals(res.status, 204);
});

Deno.test("search: Unsupported HTTP method POST -> 405", async () => {
    const { token } = await createAuthUser(client);
    const res = await fetch(base, { method: "POST", headers: authHeader(token) });
    await res.text();
    assertEquals(res.status, 405);
});

Deno.test("search: returns only available listings", async () => {
    const { token, userId } = await createAuthUser(client);
    const uniq = `Avail-${Date.now()}`;
    const availableId = await createSearchTestListing(userId, { title: `${uniq} available`, status: 'available' });
    const takenId = await createSearchTestListing(userId, { title: `${uniq} taken`, status: 'taken' });
    const res = await fetch(`${base}?q=${encodeURIComponent(uniq)}`, { headers: authHeader(token) });
    assertEquals(res.status, 200);
    const data = await res.json();
    assert(Array.isArray(data));
    const ids = data.map((d: any) => d.id);
    assert(ids.includes(availableId));
    assertEquals(ids.includes(takenId), false);
});

Deno.test("search: keyword filter matches title/description", async () => {
    const { token, userId } = await createAuthUser(client);
    const uniq = `KW-${Date.now()}`;
    await createSearchTestListing(userId, { title: `${uniq} Alpha` });
    await createSearchTestListing(userId, { title: `Other`, description: `Desc ${uniq} Bravo` });
    await createSearchTestListing(userId, { title: `Exclude Me` });
    const res = await fetch(`${base}?q=${encodeURIComponent(uniq)}`, { headers: authHeader(token) });
    assertEquals(res.status, 200);
    const data = await res.json();
    assert(Array.isArray(data));
    // Expect at least the two matching ones
    assertEquals(data.length >= 2, true);
    data.forEach((item: any) => {
        assertExists(item.id);
        assertExists(item.title);
    });
});

Deno.test("search: category_path filter supports ancestors/descendants", async () => {
    const { token, userId } = await createAuthUser(client);
    const uniq = `CAT-${Date.now()}`;
    const catBase = `electronics.${uniq}`;
    const id1 = await createSearchTestListing(userId, { title: `Phone ${uniq}`, categoryPath: `${catBase}.phones` });
    const id2 = await createSearchTestListing(userId, { title: `Accessory ${uniq}`, categoryPath: `${catBase}.accessories` });
    await createSearchTestListing(userId, { title: `Book ${uniq}`, categoryPath: `books.${uniq}` });
    // Ancestor filter should include both descendants
    const res = await fetch(`${base}?category_path=${encodeURIComponent(`electronics.${uniq}`)}`, { headers: authHeader(token) });
    assertEquals(res.status, 200);
    const data = await res.json();
    const ids = data.map((d: any) => d.id);
    assertEquals(ids.includes(id1), true);
    assertEquals(ids.includes(id2), true);
});

Deno.test("search: limit and offset work (with clamping)", async () => {
    const { token, userId } = await createAuthUser(client);
    const uniq = `LIM-${Date.now()}`;
    // Create 3 recent listings containing uniq to isolate results
    await createSearchTestListing(userId, { title: `${uniq} A` });
    await createSearchTestListing(userId, { title: `${uniq} B` });
    await createSearchTestListing(userId, { title: `${uniq} C` });
    const res1 = await fetch(`${base}?q=${encodeURIComponent(uniq)}&limit=2&offset=0`, { headers: authHeader(token) });
    assertEquals(res1.status, 200);
    const arr1 = await res1.json();
    assert(Array.isArray(arr1));
    assertEquals(arr1.length <= 2, true);
    const firstId = arr1[0]?.id;
    const res2 = await fetch(`${base}?q=${encodeURIComponent(uniq)}&limit=2&offset=1`, { headers: authHeader(token) });
    assertEquals(res2.status, 200);
    const arr2 = await res2.json();
    assert(Array.isArray(arr2));
    assertEquals(arr2.length <= 2, true);
    if (firstId && arr2[0]) {
        // With offset=1, the first element should differ from the previous first
        assertEquals(arr2[0].id === firstId, false);
    }
});

Deno.test("search: non-numeric/negative limit/offset are clamped", async () => {
    const { token, userId } = await createAuthUser(client);
    const uniq = `CLAMP-${Date.now()}`;
    await createSearchTestListing(userId, { title: `${uniq} 1` });
    await createSearchTestListing(userId, { title: `${uniq} 2` });
    // limit=-5 -> clamped to 1
    const r1 = await fetch(`${base}?q=${encodeURIComponent(uniq)}&limit=-5&offset=-10`, { headers: authHeader(token) });
    assertEquals(r1.status, 200);
    const d1 = await r1.json();
    assert(Array.isArray(d1));
    assertEquals(d1.length >= 1, true); // at least 1 due to clamp
    // limit=notnum -> parse -> 1
    const r2 = await fetch(`${base}?q=${encodeURIComponent(uniq)}&limit=notnum&offset=notnum`, { headers: authHeader(token) });
    assertEquals(r2.status, 200);
    const d2 = await r2.json();
    assert(Array.isArray(d2));
    assertEquals(d2.length >= 1, true);
});