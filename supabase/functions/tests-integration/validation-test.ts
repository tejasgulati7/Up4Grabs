import { assertEquals, assertRejects } from "jsr:@std/assert@1";
import { validate_category_attributes, validate_attribute_values } from "../utils/validation.ts";

// Simple Supabase-like stubs for validation utilities

function makeSupabaseForCategory(valid: { path: string; attributes: string[] } | null, error?: string) {
    return {
        from(table: string) {
            return {
                select(_cols: string) {
                    return this;
                },
                eq(_col: string, _val: string) {
                    return this;
                },
                async single() {
                    if (error) {
                        return { data: null, error: { message: error } };
                    }
                    if (!valid) {
                        return { data: null, error: { message: "not found" } };
                    }
                    return {
                        data: {
                            category_path: valid.path,
                            attributes: valid.attributes,
                        },
                        error: null,
                    };
                },
            };
        },
    };
}

function makeSupabaseForAttributes(options: {
    error?: string;
    defs?: Array<{ attribute_id: string; values: Array<{ value_id: string; name: string }> }>;
}) {
    return {
        from(table: string) {
            return {
                select(_cols: string) {
                    return this;
                },
                in(_col: string, _vals: string[]) {
                    if (options.error) {
                        return Promise.resolve({ data: null, error: { message: options.error } });
                    }
                    return Promise.resolve({
                        data: options.defs ?? [],
                        error: null,
                    });
                },
            };
        },
    };
}

Deno.test({
    name: "validate_category_attributes – valid and error paths",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        await t.step("throws when categoryPath is missing", async () => {
            const supabase = makeSupabaseForCategory(null);
            await assertRejects(
                () => validate_category_attributes(null, { "attr-1": "val-1" }, supabase as any),
                Error,
                "Category path is required",
            );
        });

        await t.step("throws when attributes is missing", async () => {
            const supabase = makeSupabaseForCategory(null);
            await assertRejects(
                () => validate_category_attributes("aa.aa-1.aa-1-1", undefined as any, supabase as any),
                Error,
                "Attributes are required",
            );
        });

        await t.step("throws when categoryPath is invalid", async () => {
            const supabase = makeSupabaseForCategory(null, "not found");
            await assertRejects(
                () => validate_category_attributes("invalid.path", { "attr-1": "val-1" }, supabase as any),
                Error,
                "Invalid category path: invalid.path",
            );
        });

        await t.step("returns when attributes object is empty", async () => {
            const supabase = makeSupabaseForCategory({ path: "aa.aa-1.aa-1-1", attributes: ["attr-1"] });
            // Should not throw
            await validate_category_attributes("aa.aa-1.aa-1-1", {}, supabase as any);
        });

        await t.step("throws when attribute key is invalid for category", async () => {
            const supabase = makeSupabaseForCategory({ path: "aa.aa-1.aa-1-1", attributes: ["attr-1"] });
            await assertRejects(
                () => validate_category_attributes("aa.aa-1.aa-1-1", { "invalid-attr": "val-1" }, supabase as any),
                Error,
                "Invalid attribute invalid-attr for aa.aa-1.aa-1-1",
            );
        });

        await t.step("passes for valid category and attributes", async () => {
            const supabase = makeSupabaseForCategory({ path: "aa.aa-1.aa-1-1", attributes: ["attr-1"] });
            await validate_category_attributes("aa.aa-1.aa-1-1", { "attr-1": "val-1" }, supabase as any);
        });
    },
});

Deno.test({
    name: "validate_attribute_values – valid and error paths",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        await t.step("returns early when attributes is empty", async () => {
            const supabase = makeSupabaseForAttributes({});
            await validate_attribute_values({}, supabase as any); // should not throw
        });

        await t.step("throws when fetching attribute definitions fails", async () => {
            const supabase = makeSupabaseForAttributes({ error: "DB error" });
            await assertRejects(
                () => validate_attribute_values({ "attr-1": "val-1" }, supabase as any),
                Error,
                "Failed to fetch attribute definitions: DB error",
            );
        });

        await t.step("throws when attribute definition missing", async () => {
            const supabase = makeSupabaseForAttributes({
                defs: [{ attribute_id: "other-attr", values: [] }],
            });
            await assertRejects(
                () => validate_attribute_values({ "attr-1": "val-1" }, supabase as any),
                Error,
                "Attribute definition not found for: attr-1",
            );
        });

        await t.step("throws when attribute value is invalid", async () => {
            const supabase = makeSupabaseForAttributes({
                defs: [{
                    attribute_id: "attr-1",
                    values: [{ value_id: "val-2", name: "Blue" }],
                }],
            });
            await assertRejects(
                () => validate_attribute_values({ "attr-1": "val-999" }, supabase as any),
                Error,
                "Invalid value val-999 for attribute attr-1",
            );
        });

        await t.step("passes for valid attribute and value", async () => {
            const supabase = makeSupabaseForAttributes({
                defs: [{
                    attribute_id: "attr-1",
                    values: [{ value_id: "val-2", name: "Blue" }],
                }],
            });
            await validate_attribute_values({ "attr-1": "val-2" }, supabase as any);
        });
    },
});


