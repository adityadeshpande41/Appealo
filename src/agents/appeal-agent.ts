/**
 * Appeal Agent
 *
 * Responsibility: Convert the grounded structured analysis into a professional
 * appeal letter. This agent is a WRITER — it does not re-analyze documents or
 * produce new medical reasoning.
 *
 * Input:
 * - CaseAnalysis (metadata, clinical findings, denial info)
 * - AnalysisResult (criterion determinations, evidence, rebuttals)
 *
 * Output:
 * - AppealDraft (fullText + summary + timestamp)
 *
 * Why no document tools?
 * The Policy Agent and Case Agent already extracted everything relevant.
 * The Analysis Agent already produced the reasoning and rebuttals.
 * The Appeal Agent just needs to write clearly using those structured inputs.
 *
 * Why generateObject?
 * No tools are needed, so a single generateObject call with AppealDraftSchema
 * produces validated structured output in one pass.
 */

import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { AppealDraftSchema } from "@/schemas";
import type { AppealDraft, CaseAnalysis, AnalysisResult } from "@/schemas";
import { APPEAL_AGENT_PROMPT } from "@/prompts/appeal";

/**
 * Runs the Appeal Agent.
 *
 * Receives the structured case data and analysis, produces a professional
 * appeal letter grounded entirely in the provided evidence.
 *
 * The date and generatedAt timestamp are computed in application code —
 * not left to the model to invent.
 */
export async function runAppealAgent(
  caseData: CaseAnalysis,
  analysis: AnalysisResult,
  policyMeta?: { policyNumber: string; policyTitle: string; effectiveDate: string }
): Promise<AppealDraft> {
  // Compute today's date deterministically in application code
  const todayFormatted = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Build policy metadata block if available
  const policyBlock = policyMeta
    ? `\n\nPOLICY METADATA:\n- Number: ${policyMeta.policyNumber}\n- Title: ${policyMeta.policyTitle}\n- Effective Date: ${policyMeta.effectiveDate}\n`
    : "";

  const { object } = await generateObject({
    model: openai("gpt-4o"),
    schema: AppealDraftSchema,
    system: APPEAL_AGENT_PROMPT,
    messages: [
      {
        role: "user",
        content:
          "Generate a professional appeal letter based on the following structured data.\n\n" +
          "═══════════════════════════════════════\n" +
          "CASE ANALYSIS:\n" +
          "═══════════════════════════════════════\n\n" +
          JSON.stringify(caseData, null, 2) +
          "\n\n" +
          "═══════════════════════════════════════\n" +
          "ANALYSIS RESULT:\n" +
          "═══════════════════════════════════════\n\n" +
          JSON.stringify(analysis, null, 2) +
          policyBlock +
          "\n\n" +
          "Write the complete appeal letter addressing all criteria and denial reasons. " +
          "Use only the facts and reasoning provided above. " +
          "Include the policy number, title, and effective date in the letter. " +
          "Use this date for the letter: " + todayFormatted + ". " +
          "For the generatedAt field, use any placeholder — it will be overridden.",
      },
    ],
  });

  // Override generatedAt with application-computed timestamp (never trust model for this)
  return {
    ...object,
    generatedAt: new Date().toISOString(),
  };
}
