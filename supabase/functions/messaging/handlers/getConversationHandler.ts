import { supabase } from "../../utils/supabase.ts";
import { JSON_HEADERS } from "../../utils/constants.ts";
import { authenticateUser } from "../../utils/auth.ts";

export async function handleGetConversation(req: Request, conversationId: string) {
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

    const { data: conversation, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("id", conversationId)
        .single();

    if (error || !conversation) {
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

    return new Response(JSON.stringify(conversation), {
        status: 200,
        headers: JSON_HEADERS
    });
}

