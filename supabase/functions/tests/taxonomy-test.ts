import { assert, assertEquals } from "jsr:@std/assert@1";
import { getTestClient, createAuthUser, authHeader } from "./_test_utils.ts";

const LOGGING = false; // Set to true to enable logging output

const { client, url } = getTestClient();
const base = `${url}/functions/v1/taxonomy`;

// Test 1: GET on both endpoints without auth should fail
Deno.test("taxonomy/categories: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/categories`);
    const bodyText = await res.text();
    if (LOGGING) console.log(`[taxonomy/categories: GET without auth] Status: ${res.status}, Response: ${bodyText}`);
    assertEquals(res.status, 401, `Expected 401, got ${res.status}. Response: ${bodyText}`);
});

Deno.test("taxonomy/attributes: GET without auth -> 401", async () => {
    const res = await fetch(`${base}/attributes`);
    const bodyText = await res.text();
    if (LOGGING) console.log(`[taxonomy/attributes: GET without auth] Status: ${res.status}, Response: ${bodyText}`);
    assertEquals(res.status, 401, `Expected 401, got ${res.status}. Response: ${bodyText}`);
});

// Test 2: GET on /taxonomy/categories with no args should return a response
Deno.test("taxonomy/categories: GET with auth and no args -> 200", async () => {
    try {
        const { token } = await createAuthUser(client);
        const res = await fetch(`${base}/categories`, {
            headers: authHeader(token)
        });
        const bodyText = await res.text();
        if (LOGGING) console.log(`[taxonomy/categories: GET with no args] Status: ${res.status}`);
        assertEquals(res.status, 200, `Expected 200, got ${res.status}. Response: ${bodyText}`);
        
        const data = JSON.parse(bodyText);
        if (LOGGING) console.log(`[taxonomy/categories: GET with no args] Response JSON:`, JSON.stringify(data, null, 2));
        assert(Array.isArray(data), `Expected array, got ${typeof data}. Response: ${bodyText}`);
    } catch (error) {
        if (LOGGING) console.error(`[taxonomy/categories: GET with no args] Test failed with error:`, error);
        throw error;
    }
});

// Test 3: GET on /taxonomy/categories with a category path should return some result
Deno.test("taxonomy/categories: GET with category_path -> 200 (array with structure)", async () => {
    try {
        const { token } = await createAuthUser(client);
        const categoryPath = "fr.fr-12";
        const res = await fetch(`${base}/categories?category_path=${categoryPath}`, {
            headers: authHeader(token)
        });
        const bodyText = await res.text();
        if (LOGGING) console.log(`[taxonomy/categories: GET with category_path] Status: ${res.status}`);
        assertEquals(res.status, 200, `Expected 200, got ${res.status}. Response: ${bodyText}`);
        
        const data = JSON.parse(bodyText);
        if (LOGGING) console.log(`[taxonomy/categories: GET with category_path] Response JSON:`, JSON.stringify(data, null, 2));
        assert(Array.isArray(data), `Expected array, got ${typeof data}. Response: ${bodyText}`);
        assert(data.length > 0, `Expected at least one category, got ${data.length}. Response: ${bodyText}`);
        
        // Verify structure of first item
        const firstCategory = data[0];
        assert(typeof firstCategory.category_path === "string", `Expected category_path to be string, got ${typeof firstCategory.category_path}`);
        assert(typeof firstCategory.category_name === "string", `Expected category_name to be string, got ${typeof firstCategory.category_name}`);
        assert(Array.isArray(firstCategory.attributes), `Expected attributes to be array, got ${typeof firstCategory.attributes}`);
        
        if (LOGGING) console.log(`[taxonomy/categories: GET with category_path] Found ${data.length} categories, first: ${firstCategory.category_name}`);
    } catch (error) {
        if (LOGGING) console.error(`[taxonomy/categories: GET with category_path] Test failed with error:`, error);
        throw error;
    }
});

// Test 3b: GET on /taxonomy/categories with invalid category path should return empty list
Deno.test("taxonomy/categories: GET with invalid category_path -> 200 (empty array)", async () => {
    try {
        const { token } = await createAuthUser(client);
        const invalidCategoryPath = "invalid.category.path.that.does.not.exist";
        const res = await fetch(`${base}/categories?category_path=${invalidCategoryPath}`, {
            headers: authHeader(token)
        });
        const bodyText = await res.text();
        if (LOGGING) console.log(`[taxonomy/categories: GET with invalid category_path] Status: ${res.status}, Response: ${bodyText}`);
        
        // Should return 200 with empty array
        assertEquals(res.status, 200, `Expected 200, got ${res.status}. Response: ${bodyText}`);
        
        const data = JSON.parse(bodyText);
        if (LOGGING) console.log(`[taxonomy/categories: GET with invalid category_path] Response JSON:`, JSON.stringify(data, null, 2));
        assert(Array.isArray(data), `Expected array, got ${typeof data}. Response: ${bodyText}`);
        assertEquals(data.length, 0, `Expected empty array, got ${data.length} items. Response: ${bodyText}`);
        
        if (LOGGING) console.log(`[taxonomy/categories: GET with invalid category_path] ✓ Correctly returned empty array`);
    } catch (error) {
        if (LOGGING) console.error(`[taxonomy/categories: GET with invalid category_path] Test failed with error:`, error);
        throw error;
    }
});

// Test 4: GET on /taxonomy/attributes with no params should error
Deno.test("taxonomy/attributes: missing attribute_ids -> 400", async () => {
    try {
        const { token } = await createAuthUser(client);
        const res = await fetch(`${base}/attributes`, { 
            headers: authHeader(token) 
        });
        const bodyText = await res.text();
        if (LOGGING) console.log(`[taxonomy/attributes: missing attribute_ids] Status: ${res.status}, Response: ${bodyText}`);
        assertEquals(res.status, 400, `Expected 400, got ${res.status}. Response: ${bodyText}`);
    } catch (error) {
        if (LOGGING) console.error(`[taxonomy/attributes: missing attribute_ids] Test failed with error:`, error);
        throw error;
    }
});

// Test 5: GET on attributes with some attribute ids should return values list
Deno.test("taxonomy/attributes: GET with attribute_ids -> 200 (array with values)", async () => {
    try {
        const { token } = await createAuthUser(client);
        const attributeIds = "attr-1,attr-5";
        const res = await fetch(`${base}/attributes?attribute_ids=${attributeIds}`, {
            headers: authHeader(token)
        });
        const bodyText = await res.text();
        if (LOGGING) console.log(`[taxonomy/attributes: GET with attribute_ids] Status: ${res.status}`);
        assertEquals(res.status, 200, `Expected 200, got ${res.status}. Response: ${bodyText}`);
        
        const data = JSON.parse(bodyText);
        if (LOGGING) console.log(`[taxonomy/attributes: GET with attribute_ids] Response JSON:`, JSON.stringify(data, null, 2));
        assert(Array.isArray(data), `Expected array, got ${typeof data}. Response: ${bodyText}`);
        assert(data.length > 0, `Expected at least one attribute, got ${data.length}. Response: ${bodyText}`);
        
        // Verify structure of first attribute
        const firstAttribute = data[0];
        assert(typeof firstAttribute.attribute_id === "string", `Expected attribute_id to be string, got ${typeof firstAttribute.attribute_id}`);
        assert(typeof firstAttribute.attribute_name === "string", `Expected attribute_name to be string, got ${typeof firstAttribute.attribute_name}`);
        assert(Array.isArray(firstAttribute.values), `Expected values to be array, got ${typeof firstAttribute.values}`);
        
        // Verify structure of first value
        if (firstAttribute.values.length > 0) {
            const firstValue = firstAttribute.values[0];
            assert(typeof firstValue.name === "string", `Expected value name to be string, got ${typeof firstValue.name}`);
            assert(typeof firstValue.value_id === "string", `Expected value_id to be string, got ${typeof firstValue.value_id}`);
        }
        
        if (LOGGING) console.log(`[taxonomy/attributes: GET with attribute_ids] Found ${data.length} attributes, first: ${firstAttribute.attribute_name} with ${firstAttribute.values.length} values`);
    } catch (error) {
        if (LOGGING) console.error(`[taxonomy/attributes: GET with attribute_ids] Test failed with error:`, error);
        throw error;
    }
});