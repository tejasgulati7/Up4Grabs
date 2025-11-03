import { supabase } from "../../utils/supabase.ts";
import { JSON_HEADERS } from "../../utils/constants.ts";
import { authenticateUser } from "../../utils/auth.ts";
export async function handleCreateConversation(req) {
  const authResult = await authenticateUser(req);
  if (authResult instanceof Response) return authResult;
  const { userId: claimerId } = authResult;
  const url = new URL(req.url);
  const pathParts = url.pathname.split("/").filter(Boolean);
  const listingId = pathParts[pathParts.length - 1];
  if (!listingId) {
    return new Response(JSON.stringify({
      error: "Missing listingId in URL"
    }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }
  const { data: listing, error: listingError } = await supabase.from("Listing").select("ownerId").eq("id", listingId).single();
  if (listingError || !listing) {
    return new Response(JSON.stringify({
      error: "Listing not found"
    }), {
      status: 404,
      headers: JSON_HEADERS
    });
  }
  const ownerId = listing.ownerId;
  const participants = [
    ownerId,
    claimerId
  ];
  const { data: existing } = await supabase.from("conversations").select("id").contains("participantIds", participants).eq("listing_id", listingId).maybeSingle();
  if (existing) {
    return new Response(JSON.stringify(existing), {
      status: 200,
      headers: JSON_HEADERS
    });
  }
  const { data: conversation, error } = await supabase.from("conversations").insert({
    listing_id: listingId,
    participantIds: participants,
    last_message_at: new Date().toISOString()
  }).select().single();
  if (error) {
    return new Response(JSON.stringify({
      error: error.message
    }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
  return new Response(JSON.stringify(conversation), {
    status: 201,
    headers: JSON_HEADERS
  });
}
