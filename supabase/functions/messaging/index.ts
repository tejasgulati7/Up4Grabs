import { handleCreateConversation } from "./handlers/conversationsHandler.ts";
import { handleMessages } from "./handlers/messagesHandler.ts";
import { handleListConversations } from "./handlers/listConversationsHandler.ts";
import { JSON_HEADERS } from "../utils/constants.ts";
Deno.serve(async (req)=>{
  try {
    const url = new URL(req.url);
    const path = url.pathname;
    if (req.method === "GET" && path === "/messaging/conversations") {
      return await handleListConversations(req);
    }
    if (req.method === "POST" && path.match(/^\/messaging\/conversations\/[^/]+$/)) {
      return await handleCreateConversation(req);
    }
    const messagesMatch = path.match(/^\/messaging\/conversations\/([^/]+)\/messages$/);
    if (messagesMatch) {
      const conversation_id = messagesMatch[1];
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
