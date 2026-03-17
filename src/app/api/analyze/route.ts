import { generateObject } from "ai";
import { NextResponse } from "next/server";

import { analysisModel } from "@/lib/ai/provider";
import { financialSnapshotSchema } from "@/lib/schemas/snapshot";
import {
  diagnosisAndPlanSchema,
  projectionsSchema,
} from "@/lib/schemas/analysis";
import {
  buildDiagnosisAndPlanPrompt,
  buildProjectionsPrompt,
} from "@/lib/ai/prompts";
import { validateAndClampAnalysis } from "@/lib/ai/validate";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    const parseResult = financialSnapshotSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Invalid financial snapshot", details: parseResult.error.flatten() },
        { status: 400 },
      );
    }

    const snapshot = parseResult.data;

    // Call 1: Diagnosis + Action Plan
    const diagnosisAndPlanResult = await generateObject({
      model: analysisModel,
      schema: diagnosisAndPlanSchema,
      prompt: buildDiagnosisAndPlanPrompt(snapshot),
    });

    const diagnosisAndPlan = diagnosisAndPlanResult.object;

    // Call 2: Projections (uses diagnosis + plan as context)
    const projectionsResult = await generateObject({
      model: analysisModel,
      schema: projectionsSchema,
      prompt: buildProjectionsPrompt(
        snapshot,
        JSON.stringify(diagnosisAndPlan, null, 2),
      ),
    });

    const projections = projectionsResult.object;

    // Combine and validate
    const fullAnalysis = {
      diagnosis: diagnosisAndPlan.diagnosis,
      actionPlan: diagnosisAndPlan.actionPlan,
      projections,
    };

    const validated = validateAndClampAnalysis(fullAnalysis, snapshot.creditScore);

    return NextResponse.json(validated);
  } catch (error) {
    console.error("Analysis failed:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    // Check for common API errors
    if (message.includes("API key")) {
      return NextResponse.json(
        { error: "AI service is not configured. Please set your OPENAI_API_KEY." },
        { status: 503 },
      );
    }

    if (message.includes("rate limit") || message.includes("429")) {
      return NextResponse.json(
        { error: "AI service is temporarily busy. Please try again in a moment." },
        { status: 429 },
      );
    }

    return NextResponse.json(
      { error: "We couldn't generate your analysis right now. Please try again." },
      { status: 500 },
    );
  }
}
