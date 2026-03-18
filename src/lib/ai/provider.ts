import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";

const provider = process.env.AI_PROVIDER ?? "openai";

function getModels(): { analysisModel: LanguageModel; chatModel: LanguageModel } {
  if (provider === "anthropic") {
    const anthropic = createAnthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
    return {
      analysisModel: anthropic("claude-sonnet-4-20250514"),
      chatModel: anthropic("claude-sonnet-4-20250514"),
    };
  } else { 
    // Default to OpenAI if no provider is specified
    const openai = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    return {
      analysisModel: openai("gpt-4o"),
      chatModel: openai("gpt-4o"),
    };
  }
}

const { analysisModel, chatModel } = getModels();
export { analysisModel, chatModel };
