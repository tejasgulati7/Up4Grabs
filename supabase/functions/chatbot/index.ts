import { JSON_HEADERS } from "../utils/constants.ts";
import { authenticateUser } from "../utils/auth.ts";
import { getListing } from "./handlers/listing.ts";
import { fetchAndEncodeImage } from "./handlers/image.ts";
import { initGeminiModel, askGemini } from "./handlers/genAI.ts";
export const handler = async (req)=>{
  if (req.method === "OPTIONS") return new Response(null, {
    status: 204,
    headers: JSON_HEADERS
  });
  try {
    const url = new URL(req.url);
    const pathParts = url.pathname.split("/").filter(Boolean);
    const listingId = pathParts[pathParts.length - 1];
    if (!listingId) throw new Error("Missing listingId in URL");
    const authResult = await authenticateUser(req);
    if (authResult instanceof Response) return authResult;
    const { userId } = authResult;
    const { message } = await req.json();
    if (!message) throw new Error("Missing message in request body");
    const listing = await getListing(listingId);
    let inlineData = null;
    if (listing.photoUrls?.[0]) inlineData = await fetchAndEncodeImage(listing.photoUrls[0]);
    const model = initGeminiModel();
    const reply = await askGemini(model, listing, message, inlineData);
    return new Response(JSON.stringify({
      reply,
      listingId,
      userId
    }), {
      status: 200,
      headers: JSON_HEADERS
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({
      error: err.message
    }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
};
Deno.serve(handler);
