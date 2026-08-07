/**
 * POST /api/appeal
 *
 * Generates an appeal letter from already-computed analysis.
 * Does NOT re-run Policy Agent, Case Agent, or Analysis Agent.
 *
 * Expects request body: { caseData: CaseAnalysis, analysis: AnalysisResult }
 * Returns 400 for invalid input, 500 for generation failures.
 */

import { NextResponse } from "next/server";
import { generateAppeal } from "@/orchestration/appeal-orchestrator";
import { CaseAnalysisSchema, AnalysisResultSchema } from "@/schemas";

export const maxDuration = 60;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Validate inputs against our Zod schemas — return 400 for bad input
  const parsed = body as Record<string, unknown>;
  const caseResult = CaseAnalysisSchema.safeParse(parsed.caseData);
  const analysisResult = AnalysisResultSchema.safeParse(parsed.analysis);

  if (!caseResult.success || !analysisResult.success) {
    const issues = [
      ...(!caseResult.success ? caseResult.error.issues : []),
      ...(!analysisResult.success ? analysisResult.error.issues : []),
    ];
    return NextResponse.json(
      { error: "Invalid request body", details: issues.map((i) => i.message) },
      { status: 400 }
    );
  }

  // Generate the appeal letter
  try {
    // Pass policy metadata if available in the request body
    const policyMeta = parsed.policyMeta as { policyNumber: string; policyTitle: string; effectiveDate: string } | undefined;
    const appeal = await generateAppeal(caseResult.data, analysisResult.data, policyMeta);
    return NextResponse.json(appeal);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Appeal generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
