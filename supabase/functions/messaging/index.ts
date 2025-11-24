import { handleCreateConversation } from "./handlers/conversationsHandler.ts";
import { handleMessages } from "./handlers/messagesHandler.ts";
import { handleListConversations } from "./handlers/listConversationsHandler.ts";
import { handleGetConversation } from "./handlers/getConversationHandler.ts";
import { JSON_HEADERS } from "../utils/constants.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: JSON_HEADERS
    });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname;
    // Split URL path into parts: e.g., "/conversations/123/messages" -> ["conversations", "123", "messages"]
    const pathParts = path.split("/").filter(Boolean);

    // Find index of "conversations" in pathParts: e.g., ["conversations", "123"] -> conversationsIdx = 0
    // Returns -1 if "conversations" is not found in the path
    const conversationsIdx = pathParts.indexOf("conversations");

    // Route requests based on HTTP method and path structure:
    // - GET /conversations -> list all conversations (pathParts.length === conversationsIdx + 1)
    // - GET /conversations/:id -> get specific conversation (pathParts.length === conversationsIdx + 2)
    // - POST /conversations/:listingId -> create conversation (pathParts.length === conversationsIdx + 2)
    // - GET/POST /conversations/:id/messages -> handle messages (pathParts.length === conversationsIdx + 3)
    if (req.method === "GET" && conversationsIdx >= 0 && pathParts.length === conversationsIdx + 1) {
      return await handleListConversations(req);
    }

    if (req.method === "GET" && conversationsIdx >= 0 && pathParts.length === conversationsIdx + 2) {
      const conversationId = pathParts[conversationsIdx + 1];
      return await handleGetConversation(req, conversationId);
    }

    if (req.method === "POST" && conversationsIdx >= 0 && pathParts.length === conversationsIdx + 2) {
      return await handleCreateConversation(req);
    }

    if (conversationsIdx >= 0 && pathParts.length === conversationsIdx + 3 && pathParts[conversationsIdx + 2] === "messages") {
      const conversation_id = pathParts[conversationsIdx + 1];
      return await handleMessages(req, conversation_id);
    }
    return new Response(JSON.stringify({
      error: "Not Found"
    }), {
      status: 404,
      headers: JSON_HEADERS
    });
  } catch (err) {
    console.error("Unhandled error:", err);
    return new Response(JSON.stringify({
      error: "Internal Server Error",
      details: err.message
    }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
});
