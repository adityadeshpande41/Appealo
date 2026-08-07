/**
 * Analysis Agent
 *
 * The core reasoning layer of Appealo. Receives pre-extracted structured data
 * from the Policy Agent and Case Agent, then determines:
 * - Whether each policy criterion is met, not met, or unclear
 * - How to rebut each payer denial reason with documented evidence
 *
 * KEY ARCHITECTURAL DECISIONS:
 *
 * 1. No document tools. The Analysis Agent does NOT reread source files.
 *    The Policy Agent and Case Agent already retrieved and cited the source material.
 *    This keeps responsibilities clean and avoids redundant LLM/tool calls.
 *
 * 2. Citations are propagated, not regenerated. The CaseAnalysis already contains
 *    citations on each finding. The Analysis Agent carries those citations forward
 *    into its supportingEvidence — it does not manufacture new ones.
 *
 * 3. Uses generateObject (not generateText) because this agent has no tools to call.
 *    It receives all context as input and produces structured output in one pass.
 */

import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { AnalysisResultSchema } from "@/schemas";
import type { AnalysisResult, PolicyAnalysis, CaseAnalysis } from "@/schemas";
import { ANALYSIS_AGENT_PROMPT } from "@/prompts/analysis";

/**
 * Runs the Analysis Agent.
 *
 * Input: PolicyAnalysis + CaseAnalysis (outputs of prior agents)
 * Output: AnalysisResult (criterion analyses + denial rebuttals)
 *
 * The PolicyAnalysis and CaseAnalysis are serialized into the user message
 * so the model has the full structured context to reason over.
 */
export async function runAnalysisAgent(
  policy: PolicyAnalysis,
  caseData: CaseAnalysis
): Promise<AnalysisResult> {
  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: AnalysisResultSchema,
    system: ANALYSIS_AGENT_PROMPT,
    messages: [
      {
        role: "user",
        content:
          "Analyze the following case against the policy requirements.\n\n" +
          "═══════════════════════════════════════\n" +
          "POLICY ANALYSIS (what the payer requires):\n" +
          "═══════════════════════════════════════\n\n" +
          JSON.stringify(policy, null, 2) +
          "\n\n" +
          "═══════════════════════════════════════\n" +
          "CASE ANALYSIS (what is documented):\n" +
          "═══════════════════════════════════════\n\n" +
          JSON.stringify(caseData, null, 2) +
          "\n\n" +
          "For each criterion in the policy (A through E):\n" +
          "1. State the policy requirement\n" +
          "2. Identify supporting evidence from the case (carry forward existing citations)\n" +
          "3. Explain the reasoning\n" +
          "4. Determine the status: met, not_met, or unclear\n" +
          "5. Note any missing evidence\n\n" +
          "For each denial reason in the case:\n" +
          "1. State the payer's denial\n" +
          "2. Identify the relevant policy requirement\n" +
          "3. Identify documented evidence addressing the denial\n" +
          "4. Construct a grounded rebuttal argument",
      },
    ],
  });

  return object;
}
