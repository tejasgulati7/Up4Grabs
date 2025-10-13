import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
const CLAIMS = "claims";
const LISTINGS = "Listing";
const CONVERSATIONS = "conversations";
const USERS = "User";
serve(async (req)=>{
  const url = new URL(req.url);
  const method = req.method;
  const path = url.pathname.split("/").filter(Boolean);
  const claimsIdx = path.lastIndexOf("claims");
  const tail = claimsIdx >= 0 ? path.slice(claimsIdx + 1) : [];
  const id = tail[0] || null;
  if (method === "OPTIONS") {
    return respond({
      ok: true
    }, 200);
  }
  const authHeader = req.headers.get("authorization") ?? "";
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: authHeader
      }
    }
  });
  // Auth
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth?.user) {
    return respond({
      error: "unauthorized"
    }, 401);
  }
  const currentUser = auth.user;
  // Routes:
  // POST   /claims                      -> create a claim
  // GET    /claims?listing_id=&as=      -> list claims
  // GET    /claims/:id                  -> get single claim
  // PATCH  /claims/:id                  -> update status
  // DELETE /claims/:id                  -> cancel claim
  // /claims (collection)
  if (!id) {
    if (method === "POST") {
      let body = {};
      try {
        body = await req.json();
      } catch  {}
      const listingId = body.listingId;
      if (!listingId) {
        return respond({
          error: "listingId is required"
        }, 400);
      }
      // Fetch listing
      const { data: listing, error: lerr } = await supabase.from(LISTINGS).select("id, ownerId, status").eq("id", listingId).single();
      if (lerr || !listing) {
        return respond({
          error: "listing not found"
        }, 404);
      }
      if (listing.status && listing.status !== "available") {
        return respond({
          error: "listing not available for claims"
        }, 409);
      }
      if (listing.ownerId === currentUser.id) {
        return respond({
          error: "owner cannot claim own listing"
        }, 403);
      }
      // Check duplicate pending claim
      const { data: dup } = await supabase.from(CLAIMS).select("id").eq("listing_id", listingId).eq("claimer_id", currentUser.id).eq("status", "pending").maybeSingle();
      if (dup) {
        return respond({
          error: "you already have a pending claim"
        }, 409);
      }
      // Create claim
      const { data, error } = await supabase.from(CLAIMS).insert([
        {
          listing_id: listingId,
          owner_id: listing.ownerId,
          claimer_id: currentUser.id,
          status: "pending",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]).select("*").single();
      if (error) {
        return respond({
          error: error.message
        }, 400);
      }
      // Auto-create conversation
      const { data: conversation } = await supabase.from(CONVERSATIONS).insert({
        listing_id: listingId,
        created_at: new Date().toISOString()
      }).select("id").single();
      return respond({
        ...data,
        conversationId: conversation?.id
      }, 201);
    }
    if (method === "GET") {
      // Filters
      const listingId = url.searchParams.get("listing_id") || url.searchParams.get("listingId");
      const statusFilter = url.searchParams.get("status");
      const _as = url.searchParams.get("as"); // "owner" | "claimer"
      let q = supabase.from(CLAIMS).select("*").order("created_at", {
        ascending: false
      });
      if (listingId) q = q.eq("listing_id", listingId);
      if (statusFilter) q = q.eq("status", statusFilter);
      if (_as === "owner") q = q.eq("owner_id", currentUser.id);
      if (_as === "claimer") q = q.eq("claimer_id", currentUser.id);
      const { data, error } = await q;
      if (error) {
        return respond({
          error: error.message
        }, 400);
      }
      return respond({
        claims: data,
        count: data?.length || 0
      });
    }
    return respond({
      error: "not found"
    }, 404);
  }
  // /claims/:id (single claim)
  if (id) {
    if (method === "GET") {
      const { data, error } = await supabase.from(CLAIMS).select("*").eq("id", id).single();
      if (error || !data) {
        return respond({
          error: "not found"
        }, 404);
      }
      // Get listing details
      const { data: listing } = await supabase.from(LISTINGS).select("id, title, description, photoUrls, status, ownerId").eq("id", data.listing_id).single();
      // Permission check
      const isOwner = listing?.ownerId === currentUser.id;
      const isClaimer = data.claimer_id === currentUser.id;
      if (!isOwner && !isClaimer) {
        return respond({
          error: "forbidden"
        }, 403);
      }
      return respond({
        ...data,
        listing
      });
    }
    if (method === "PATCH") {
      let body = {};
      try {
        body = await req.json();
      } catch  {
        return respond({
          error: "invalid JSON"
        }, 400);
      }
      const status = body.status;
      if (!status) {
        return respond({
          error: "status is required"
        }, 400);
      }
      // Get current claim
      const { data: current, error: cerr } = await supabase.from(CLAIMS).select("*").eq("id", id).single();
      if (cerr || !current) {
        return respond({
          error: "not found"
        }, 404);
      }
      // Get listing owner
      const { data: listing } = await supabase.from(LISTINGS).select("ownerId").eq("id", current.listing_id).single();
      // Permission checks
      const isOwner = listing?.ownerId === currentUser.id;
      const isClaimer = current.claimer_id === currentUser.id;
      if (status === "accepted" && !isOwner) {
        return respond({
          error: "only listing owner can accept claims"
        }, 403);
      }
      if (status === "cancelled" && !isClaimer) {
        return respond({
          error: "only claimer can cancel their claim"
        }, 403);
      }
      if (status === "completed" && !isOwner && !isClaimer) {
        return respond({
          error: "only owner or claimer can mark completed"
        }, 403);
      }
      if (status === "cancelled" && current.status !== "pending") {
        return respond({
          error: "only pending claims can be cancelled"
        }, 409);
      }
      if (status === "accepted") {
        const { data: accepted } = await supabase.from(CLAIMS).select("id").eq("listing_id", current.listing_id).eq("status", "accepted").maybeSingle();
        if (accepted && accepted.id !== id) {
          return respond({
            error: "another claim is already accepted for this listing"
          }, 409);
        }
      }
      // Update claim
      const { data, error } = await supabase.from(CLAIMS).update({
        status,
        updated_at: new Date().toISOString()
      }).eq("id", id).select("*").single();
      if (error) {
        return respond({
          error: error.message
        }, 400);
      }
      if (status === "accepted") {
        // Update listing to 'claimed'
        await supabase.from(LISTINGS).update({
          status: "claimed"
        }).eq("id", current.listing_id);
        // Auto-reject other pending claims
        await supabase.from(CLAIMS).update({
          status: "cancelled",
          updated_at: new Date().toISOString()
        }).eq("listing_id", current.listing_id).eq("status", "pending").neq("id", id);
      }
      if (status === "completed") {
        await supabase.from(LISTINGS).update({
          status: "completed"
        }).eq("id", current.listing_id);
      }
      return respond(data);
    }
    if (method === "DELETE") {
      const { data: current } = await supabase.from(CLAIMS).select("claimer_id").eq("id", id).single();
      if (!current) {
        return respond({
          error: "not found"
        }, 404);
      }
      if (current.claimer_id !== currentUser.id) {
        return respond({
          error: "only claimer can delete their claim"
        }, 403);
      }
      const { data, error } = await supabase.from(CLAIMS).update({
        status: "cancelled",
        updated_at: new Date().toISOString()
      }).eq("id", id).select("*").single();
      if (error) {
        return respond({
          error: error.message
        }, 400);
      }
      return respond(data);
    }
  }
  return respond({
    error: "not found"
  }, 404);
});
function respond(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "authorization, content-type"
    }
  });
}
