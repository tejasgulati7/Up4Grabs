import { supabase } from "../../utils/supabase.ts";
import { JSON_HEADERS } from "../../utils/constants.ts";
import { authenticateUser } from "../../utils/auth.ts";
export async function handleMessages(req, conversationId) {
  const url = new URL(req.url);
  const pathParts = url.pathname.split("/").filter(Boolean);
  if (!conversationId) {
    return new Response(JSON.stringify({
      error: "Missing conversationId"
    }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }
  const authResult = await authenticateUser(req);
  if (authResult instanceof Response) return authResult;
  const { userId } = authResult;
  if (req.method === "GET") {
    const { data: messages, error } = await supabase.from("messages").select("*").eq("conversation_id", conversationId).order("created_at", {
      ascending: true
    });
    if (error) {
      return new Response(JSON.stringify({
        error: error.message
      }), {
        status: 500,
        headers: JSON_HEADERS
      });
    }
    return new Response(JSON.stringify(messages), {
      status: 200,
      headers: JSON_HEADERS
    });
  }
  if (req.method === "POST") {
    const { text, photo_url } = await req.json();
    if (!text && !photo_url) {
      return new Response(JSON.stringify({
        error: "Message must contain text or photo_url"
      }), {
        status: 400,
        headers: JSON_HEADERS
      });
    }
    const { data: conversation, error: convError } = await supabase.from("conversations").select("participantIds").eq("id", conversationId).single();
    if (convError || !conversation) {
      return new Response(JSON.stringify({
        error: "Conversation not found"
      }), {
        status: 404,
        headers: JSON_HEADERS
      });
    }
    if (!conversation.participantIds.includes(userId)) {
      return new Response(JSON.stringify({
        error: "Unauthorized"
      }), {
        status: 403,
        headers: JSON_HEADERS
      });
    }
    
    // Determine recipient_id: the other participant who is not the sender
    const recipient_id = conversation.participantIds.find((id: string) => id !== userId);
    
    const { data: newMessage, error: messageError } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: userId,
      recipient_id: recipient_id,
      text,
      photo_url
    }).select().single();
    if (messageError) {
      return new Response(JSON.stringify({
        error: messageError.message
      }), {
        status: 500,
        headers: JSON_HEADERS
      });
    }
    await supabase.from("conversations").update({
      last_message_at: new Date().toISOString()
    }).eq("id", conversationId);
    return new Response(JSON.stringify(newMessage), {
      status: 201,
      headers: JSON_HEADERS
    });
  }
  return new Response("Method Not Allowed", {
    status: 405
  });
}
