import { createClient } from "npm:@supabase/supabase-js@2.29.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const params = url.searchParams;

    if (pathname === "/listings/" || pathname === "/listings") {
      const { data, error } = await supabase
        .from("Listing")
        .select("*")
        .order("createdAt", { ascending: false });

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify(data ?? []), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const matchItem = pathname.match(/^\/listings\/([^/]+)$/);
    if (matchItem) {
      const itemId = matchItem[1];

      const { data, error } = await supabase
        .from("Listing")
        .select("*")
        .eq("id", itemId)
        .maybeSingle();

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (!data) {
        return new Response(JSON.stringify({ detail: "Listing not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const matchNearby = pathname.match(/^\/listings\/nearby\/([^/]+)$/);
    if (matchNearby) {
      const uId = matchNearby[1];
      const radiusKm = parseFloat(params.get("radius_km") || "5");

      const { data: userData, error: userError } = await supabase
        .from("User")
        .select("publicCenter")
        .eq("id", uId)
        .maybeSingle();

      if (userError || !userData) {
        return new Response(JSON.stringify({ detail: "User not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const userLat = userData.publicCenter.lat;
      const userLng = userData.publicCenter.lng;

      const { data: listings, error: listingsError } = await supabase
        .from("Listing")
        .select("*")
        .eq("status", "available");

      if (listingsError) {
        return new Response(JSON.stringify({ error: listingsError.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }

      const nearby = (listings ?? [])
        .map((l: any) => {
          const lat = l.publicCenter.lat;
          const lng = l.publicCenter.lng;
          const distance = haversineDistance(userLat, userLng, lat, lng);
          return { ...l, _distance: distance };
        })
        .filter((l: any) => l._distance <= radiusKm)
        .sort((a: any, b: any) => a._distance - b._distance)
        .map((l: any) => {
          const copy = { ...l };
          delete copy._distance;
          return copy;
        });

      return new Response(JSON.stringify(nearby), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ detail: "Not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
