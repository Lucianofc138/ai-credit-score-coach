import { streamText, type UIMessage } from "ai";

import { chatModel } from "@/lib/ai/provider";
import { buildChatSystemPrompt } from "@/lib/ai/prompts";

export async function POST(request: Request) {
  try {
    const { messages, snapshot, analysis } = await request.json();

    if (!snapshot || !analysis) {
      return new Response(
        JSON.stringify({ error: "Missing snapshot or analysis context." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const systemPrompt = buildChatSystemPrompt(
      snapshot,
      JSON.stringify(analysis, null, 2),
    );

    // Convert UIMessages to CoreMessages for the API
    const coreMessages = (messages as UIMessage[]).map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.parts
        .filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join(""),
    }));

    const result = streamText({
      model: chatModel,
      system: systemPrompt,
      messages: coreMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Chat failed:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    if (message.includes("API key")) {
      return new Response(
        JSON.stringify({ error: "AI service is not configured." }),
        { status: 503, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ error: "Chat is temporarily unavailable. Please try again." }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
