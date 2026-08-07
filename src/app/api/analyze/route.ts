/**
 * POST /api/analyze
 *
 * Runs the full case analysis pipeline:
 * Policy Agent + Case Agent (parallel) → Analysis Agent
 *
 * Returns the structured analysis including policy requirements,
 * case facts, criterion determinations, and denial rebuttals.
 * Does NOT generate the appeal letter.
 */

import { NextResponse } from "next/server";
import { runCaseAnalysis } from "@/orchestration/appeal-orchestrator";

export const maxDuration = 120;

export async function POST() {
  try {
    const result = await runCaseAnalysis();
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Analysis pipeline failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
