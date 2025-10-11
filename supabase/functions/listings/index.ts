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

async function getUserCenter(uId: string) {
  const { data, error } = await supabase.from("User").select("publicCenter").eq("id", uId).maybeSingle();
  if (error || !data) throw new Error("User not found");
  return data.publicCenter;
}

async function getAvailableListings() {
  const { data, error } = await supabase.from("Listing").select("*").eq("status", "available");
  if (error) throw new Error(error.message);
  return data ?? [];
}

function filterNearby(listings: any[], lat: number, lng: number, radius_km: number) {
  return listings
    .map(l => ({ ...l, _distance: haversineDistance(lat, lng, l.publicCenter.lat, l.publicCenter.lng) }))
    .filter(l => l._distance <= radius_km);
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const method = req.method;

    if (pathname === "/listings" || pathname === "/listings/") {
      if (method === "GET") {
        const { data, error } = await supabase.from("Listing").select("*").order("createdAt", { ascending: false });
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify(data ?? []), { status: 200, headers: { "Content-Type": "application/json" } });
      }

      if (method === "POST") {
        const body = await req.json();
        const { data, error } = await supabase.from("Listing").insert([body]).select().single();
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify(data), { status: 201, headers: { "Content-Type": "application/json" } });
      }

      return new Response("Method Not Allowed", { status: 405 });
    }

    const matchId = pathname.match(/^\/listings\/([^/]+)$/);
    if (matchId) {
      const itemId = matchId[1];
      const { data, error } = await supabase.from("Listing").select("*").eq("id", itemId).maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return new Response(JSON.stringify({ detail: "Listing not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
      return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const matchNearby = pathname.match(/^\/listings\/nearby\/([^/]+)$/);
    if (matchNearby) {
      const uId = matchNearby[1];
      const radius_km = Number(url.searchParams.get("radius")) || 5;
      const userCenter = await getUserCenter(uId);
      let listings = await getAvailableListings();
      let nearby = filterNearby(listings, userCenter.lat, userCenter.lng, radius_km);
      nearby.sort((a, b) => a._distance - b._distance);
      nearby = nearby.map(({ _distance, ...rest }) => rest); // remove temporary distance
      return new Response(JSON.stringify(nearby), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const matchRecent = pathname.match(/^\/listings\/recent\/([^/]+)$/);
    if (matchRecent) {
      const uId = matchRecent[1];
      const radius_km = Number(url.searchParams.get("radius")) || 5;
      const userCenter = await getUserCenter(uId);
      let listings = await getAvailableListings();
      let nearby = filterNearby(listings, userCenter.lat, userCenter.lng, radius_km);
      nearby.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return new Response(JSON.stringify(nearby), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ detail: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });

  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message || "Internal Server Error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
