import { assertEquals, assert } from "jsr:@std/assert@1";
import { GeoPoint, haversineDistance, WatchlistEntry } from "../utils/types.ts";

Deno.test({
    name: "GeoPoint and haversineDistance helpers",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async (t) => {
        await t.step("GeoPoint.fromWKB returns null for invalid input", () => {
            assertEquals(GeoPoint.fromWKB(null as any), null);
            assertEquals(GeoPoint.fromWKB("" as any), null);
        });

        await t.step("GeoPoint.fromWKB parses non-empty WKB-like hex", () => {
            // Any sufficiently long hex string will exercise the parsing path; we only
            // assert that it returns a GeoPoint and not null.
            const hex = "00".repeat(32); // 32 bytes -> enough for getFloat64 reads
            const p = GeoPoint.fromWKB(hex)!;
            assert(p instanceof GeoPoint);
            assertEquals(typeof p.toWKT(), "string");
        });

        await t.step("GeoPoint.fromJSON handles valid and invalid JSON", () => {
            const good = GeoPoint.fromJSON({ type: "Point", coordinates: [1, 2] })!;
            assertEquals(good.toWKT(), "SRID=4326;POINT(1 2)");

            assertEquals(GeoPoint.fromJSON(null as any), null);
            assertEquals(GeoPoint.fromJSON({ type: "LineString" } as any), null);
            assertEquals(GeoPoint.fromJSON({ type: "Point", coordinates: "bad" } as any), null);
        });

        await t.step("haversineDistance computes finite distance for valid points", () => {
            const p1 = { lat: 37.7749, lng: -122.4194 }; // SF
            const p2 = { lat: 34.0522, lng: -118.2437 }; // LA
            const d = haversineDistance(p1, p2);
            assert(Number.isFinite(d));
            // Rough sanity check ~559 km
            assert(d > 500 && d < 700);
        });

        await t.step("haversineDistance returns NaN for invalid inputs", () => {
            const d = haversineDistance({ lat: 0, lng: 0 }, { foo: "bar" } as any);
            assert(Number.isNaN(d));
        });
    },
});

Deno.test({
    name: "WatchlistEntry constructor and toPayload",
    sanitizeOps: false,
    sanitizeResources: false,
    fn: () => {
        const raw = {
            id: "wl-1",
            user_id: "user-1",
            keyword: "keyword",
            category_path: "aa.aa-1.aa-1-1",
            attributes: { "attr-1": "val-2" },
            center: null,
            radius_km: 10,
            matched_listing_ids: ["listing-1"],
            created_at: new Date().toISOString(),
        };

        const entry = new WatchlistEntry(raw);
        assertEquals(entry.id, "wl-1");
        assertEquals(entry.user_id, "user-1");
        assertEquals(entry.keyword, "keyword");
        assertEquals(entry.category_path, "aa.aa-1.aa-1-1");
        assertEquals(entry.radius_km, 10);

        const payload = entry.toPayload();
        assertEquals(payload.user_id, "user-1");
        assertEquals(payload.keyword, "keyword");
        assertEquals(payload.category_path, "aa.aa-1.aa-1-1");
        assertEquals(payload.attributes, { "attr-1": "val-2" });
        // center was null -> center should be undefined in payload
        assertEquals(payload.center, undefined);
    },
});


