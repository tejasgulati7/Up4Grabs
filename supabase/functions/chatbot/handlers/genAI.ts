import { GoogleGenerativeAI } from "npm:@google/generative-ai";
export function initGeminiModel(modelName = "gemini-2.5-flash") {
  const genAI = new GoogleGenerativeAI(Deno.env.get("GEMINI_API_KEY") ?? "");
  return genAI.getGenerativeModel({
    model: modelName
  });
}
export async function askGemini(model, listing, message, inlineData) {
  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [
          inlineData ? {
            inlineData
          } : {},
          {
            text: `You are a helpful assistant answering questions about product listings.

Listing details:
${JSON.stringify({
              title: listing.title,
              description: listing.description,
              price: listing.price,
              category: listing.category
            }, null, 2)}

User message:
${message}`
          }
        ]
      }
    ]
  });
  const result = await chat.sendMessage("Please answer the user clearly and concisely.");
  return result.response.text();
}
