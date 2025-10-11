import { createClient } from "npm:@supabase/supabase-js@2.29.0";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false
  }
});
function haversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg)=>deg * Math.PI / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const radius_km = Number(url.searchParams.get("radius_km") || 5);

    async function getUserCenter(uId: string) {
      const { data: userData, error: userError } = await supabase
        .from("User")
        .select("publicCenter")
        .eq("id", uId)
        .maybeSingle();

      if (userError || !userData) return null;
      return userData.publicCenter;
    }

    async function filterByDistance(uId: string) {
      const userCenter = await getUserCenter(uId);
      if (!userCenter) return { error: "User not found" };

      const { data: listings, error: listingsError } = await supabase
        .from("Listing")
        .select("*")
        .eq("status", "available");

      if (listingsError) return { error: listingsError.message };

      const filtered = (listings || []).filter((l: any) => {
        const dist = haversineDistance(
          userCenter.lat,
          userCenter.lng,
          l.publicCenter.lat,
          l.publicCenter.lng
        );
        return dist <= radius_km;
      });

      return { listings: filtered };
    }

    if (pathname === "/listings" || pathname === "/listings/") {
      const { data, error } = await supabase
        .from("Listing")
        .select("*")
        .order("createdAt", { ascending: false });

      if (error) throw error;

      return new Response(JSON.stringify(data ?? []), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const itemMatch = pathname.match(/^\/listings\/([^/]+)$/);
    if (itemMatch) {
      const itemId = itemMatch[1];
      const { data, error } = await supabase
        .from("Listing")
        .select("*")
        .eq("id", itemId)
        .maybeSingle();

      if (error) throw error;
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

    const nearbyMatch = pathname.match(/^\/listings\/nearby\/([^/]+)$/);
    if (nearbyMatch) {
      const uId = nearbyMatch[1];
      const { listings, error } = await filterByDistance(uId);
      if (error) {
        return new Response(JSON.stringify({ detail: error }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const userCenter = await getUserCenter(uId)!;
      const sortedByDistance = listings.sort(
        (a: any, b: any) =>
          haversineDistance(userCenter.lat, userCenter.lng, a.publicCenter.lat, a.publicCenter.lng) -
          haversineDistance(userCenter.lat, userCenter.lng, b.publicCenter.lat, b.publicCenter.lng)
      );

      return new Response(JSON.stringify(sortedByDistance), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const recentMatch = pathname.match(/^\/listings\/recent\/([^/]+)$/);
    if (recentMatch) {
      const uId = recentMatch[1];
      const { listings, error } = await filterByDistance(uId);
      if (error) {
        return new Response(JSON.stringify({ detail: error }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const sortedByRecent = listings.sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      return new Response(JSON.stringify(sortedByRecent), {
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
