import { supabase } from "../../utils/supabase.ts";
import { JSON_HEADERS } from "../../utils/constants.ts";
import { authenticateUser } from "../../utils/auth.ts";
export async function handleListConversations(req) {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({
      error: "Method Not Allowed"
    }), {
      status: 405,
      headers: JSON_HEADERS
    });
  }
  const authResult = await authenticateUser(req);
  if (authResult instanceof Response) return authResult;
  const { userId } = authResult;
  const { data: conversations, error } = await supabase.from("conversations").select("*").contains("participantIds", [
    userId
  ]).order("last_message_at", {
    ascending: false
  });
  if (error) {
    return new Response(JSON.stringify({
      error: error.message
    }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
  return new Response(JSON.stringify(conversations), {
    status: 200,
    headers: JSON_HEADERS
  });
}
