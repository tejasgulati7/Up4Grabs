import { createClient } from "npm:@supabase/supabase-js@2.29.0";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false
  }
});
class GeoPoint {
  type = "Point";
  coordinates;
  constructor(lng, lat){
    this.coordinates = [
      lng,
      lat
    ];
  }
  toWKT() {
    return `SRID=4326;POINT(${this.coordinates[0]} ${this.coordinates[1]})`;
  }
}
function makeGeoPointWKT(obj) {
  if (!obj || typeof obj.lng !== "number" || typeof obj.lat !== "number") return null;
  return new GeoPoint(obj.lng, obj.lat).toWKT();
}
function haversineDistance(p1, p2) {
  const R = 6371;
  const toRad = (v)=>v * Math.PI / 180;
  const dLat = toRad(p2.lat - p1.lat);
  const dLng = toRad(p2.lng - p1.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
function parseWKBPoint(hex) {
  if (!hex || hex.length < 50) return null;
  const buf = new Uint8Array(hex.match(/.{1,2}/g).map((b)=>parseInt(b, 16)));
  const view = new DataView(buf.buffer);
  const littleEndian = buf[0] === 1;
  const lng = view.getFloat64(9, littleEndian);
  const lat = view.getFloat64(17, littleEndian);
  return {
    lng,
    lat
  };
}
async function getUserCoords(userId) {
  const { data: user, error } = await supabase.from("User").select("publicCenter").eq("id", userId).single();
  if (error) throw error;
  if (!user?.publicCenter) return null;
  const coords = parseWKBPoint(user.publicCenter);
  return coords || null;
}
async function getListingsWithDistance(userCoords, radiusKm) {
  const { data: listings, error } = await supabase.from("Listing").select("*");
  if (error) throw error;
  const withDistance = listings.map((listing)=>{
    const coords = parseWKBPoint(listing.publicCenter);
    if (!coords) return {
      ...listing,
      distance: null
    };
    return {
      ...listing,
      distance: haversineDistance(userCoords, coords)
    };
  });
  return withDistance.filter((l)=>l.distance !== null && l.distance <= radiusKm);
}
Deno.serve(async (req)=>{
  try {
    const url = new URL(req.url);
    const path = url.pathname.split("/").filter(Boolean);
    const method = req.method;
    if (method === "POST" && path[0] === "listings") {
      const body = await req.json();
      const payload = {
        ownerId: body.ownerId,
        title: body.title,
        description: body.description,
        status: body.status ?? "available",
        condition: body.condition ?? "new",
        photoUrls: body.photoUrls ?? [],
        expiresAt: body.expiresAt,
        attributes: body.attributes ?? {},
        categoryPath: body.categoryPath,
        publicCenter: makeGeoPointWKT(body.publicCenter),
        preciseLocation: makeGeoPointWKT(body.preciseLocation)
      };
      const { data, error } = await supabase.from("Listing").insert([
        payload
      ]).select().single();
      if (error) throw error;
      return new Response(JSON.stringify(data), {
        status: 201,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    if (method === "GET" && path[0] === "listings" && path.length === 1) {
      const { data, error } = await supabase.from("Listing").select("*").order("createdAt", {
        ascending: false
      });
      if (error) throw error;
      return new Response(JSON.stringify(data ?? []), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    if (method === "GET" && path[0] === "listings" && path.length === 2) {
      const itemId = path[1];
      const { data, error } = await supabase.from("Listing").select("*").eq("id", itemId).maybeSingle();
      if (error) throw error;
      if (!data) return new Response(JSON.stringify({
        detail: "Listing not found"
      }), {
        status: 404,
        headers: {
          "Content-Type": "application/json"
        }
      });
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    if (method === "GET" && path[0] === "listings" && path[1] === "nearby" && path[2]) {
      const userId = path[2];
      const radiusKm = Number(url.searchParams.get("radius")) || 5;
      const userCoords = await getUserCoords(userId);
      if (!userCoords) return new Response(JSON.stringify({
        detail: "User location not found"
      }), {
        status: 404,
        headers: {
          "Content-Type": "application/json"
        }
      });
      const nearby = (await getListingsWithDistance(userCoords, radiusKm)).sort((a, b)=>a.distance - b.distance);
      return new Response(JSON.stringify(nearby), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    if (method === "GET" && path[0] === "listings" && path[1] === "recent" && path[2]) {
      const userId = path[2];
      const radiusKm = Number(url.searchParams.get("radius")) || 5;
      const userCoords = await getUserCoords(userId);
      if (!userCoords) return new Response(JSON.stringify({
        detail: "User location not found"
      }), {
        status: 404,
        headers: {
          "Content-Type": "application/json"
        }
      });
      const recent = (await getListingsWithDistance(userCoords, radiusKm)).sort((a, b)=>new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return new Response(JSON.stringify(recent), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    return new Response(JSON.stringify({
      detail: "Not found"
    }), {
      status: 404,
      headers: {
        "Content-Type": "application/json"
      }
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({
      error: err.message
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json"
      }
    });
  }
});
