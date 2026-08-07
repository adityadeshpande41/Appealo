/**
 * Appeal Orchestrator
 *
 * Simple TypeScript coordination code — NOT an AI agent.
 * Runs the specialized agents in the correct order and passes
 * structured outputs between them.
 *
 * Two main entry points:
 * 1. runCaseAnalysis() — extracts and analyzes the case (no letter)
 * 2. generateAppeal() — generates the appeal letter from existing analysis
 *
 * This separation means the UI can show analysis results without paying
 * for / waiting on letter generation until the user explicitly requests it.
 *
 * Execution graph for analysis:
 *
 *   Policy Agent ────────┐
 *                        ├── Analysis Agent
 *   Case Agent ──────────┘
 */

import { runPolicyAgent } from "@/agents/policy-agent";
import { runCaseAgent } from "@/agents/case-agent";
import { runAnalysisAgent } from "@/agents/analysis-agent";
import { runAppealAgent } from "@/agents/appeal-agent";
import type { PolicyAnalysis, CaseAnalysis, AnalysisResult, AppealDraft } from "@/schemas";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

/** Result of the analysis phase (no appeal letter yet). */
export type CaseAnalysisResult = {
  policy: PolicyAnalysis;
  caseData: CaseAnalysis;
  analysis: AnalysisResult;
};

/** Complete result including the appeal letter. */
export type AppealPipelineResult = CaseAnalysisResult & {
  appeal: AppealDraft;
};

// ─────────────────────────────────────────────────────────────────────────────
// Entry Points
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Runs the analysis pipeline: extraction + reasoning.
 * Does NOT generate an appeal letter.
 *
 * Policy Agent and Case Agent run in parallel (Promise.all) because
 * they are independent — neither needs the other's output.
 */
export async function runCaseAnalysis(): Promise<CaseAnalysisResult> {
  const [policy, caseData] = await Promise.all([
    runPolicyAgent(),
    runCaseAgent(),
  ]);

  const analysis = await runAnalysisAgent(policy, caseData);

  return { policy, caseData, analysis };
}

/**
 * Generates an appeal letter from already-computed analysis.
 * Does NOT re-run Policy Agent, Case Agent, or Analysis Agent.
 * Optionally accepts policy metadata for the letter header.
 */
export async function generateAppeal(
  caseData: CaseAnalysis,
  analysis: AnalysisResult,
  policyMeta?: { policyNumber: string; policyTitle: string; effectiveDate: string }
): Promise<AppealDraft> {
  return runAppealAgent(caseData, analysis, policyMeta);
}

/**
 * Convenience: runs the full pipeline end-to-end.
 * Useful for testing; the UI should use runCaseAnalysis + generateAppeal separately.
 */
export async function runAppealPipeline(): Promise<AppealPipelineResult> {
  const { policy, caseData, analysis } = await runCaseAnalysis();
  const appeal = await generateAppeal(caseData, analysis, {
    policyNumber: policy.policyNumber,
    policyTitle: policy.policyTitle,
    effectiveDate: policy.effectiveDate,
  });
  return { policy, caseData, analysis, appeal };
}
