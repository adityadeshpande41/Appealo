/**
 * Case Agent
 *
 * Responsibility: Read the requisition and clinical document, then extract
 * the complete case as a structured CaseAnalysis object.
 *
 * CaseAnalysis is one cohesive representation of everything known about the case:
 * - metadata (patient, insurance, provider, test, authorization, appeal info)
 * - clinical findings with citations
 * - prior testing with citations
 * - physician assessment and medical management impact
 * - denial reasons with citations
 *
 * This agent does NOT evaluate whether policy criteria are met.
 * This agent does NOT produce rebuttals.
 * It answers: "What happened, what's documented, and why was it denied?"
 *
 * Same single-call pattern as the Policy Agent:
 * generateText + tools + experimental_output for one clean execution.
 */

import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";
import { CaseAnalysisSchema } from "@/schemas";
import type { CaseAnalysis } from "@/schemas";
import { readDocument, getDocumentSection } from "@/tools";
import { CASE_AGENT_PROMPT } from "@/prompts/case";

/**
 * Runs the Case Agent.
 *
 * Flow: model calls readDocument("requisition") and readDocument("clinical") →
 * reads both documents → returns a schema-validated CaseAnalysis.
 *
 * No case conclusions are hardcoded. The agent extracts what the documents say.
 * Citations use excerpts from the actual document text — not invented wording.
 */
export async function runCaseAgent(): Promise<CaseAnalysis> {
  const result = await generateText({
    model: openai("gpt-4o"),
    system: CASE_AGENT_PROMPT,
    messages: [
      {
        role: "user",
        content:
          "Read both the requisition (readDocument with documentId 'requisition') " +
          "and the clinical genetics note (readDocument with documentId 'clinical'). " +
          "Then extract the complete structured case analysis including:\n" +
          "- Full case metadata\n" +
          "- All clinical findings with citations\n" +
          "- All prior testing with citations\n" +
          "- Physician assessment with citation\n" +
          "- Medical management impact statement with citation\n" +
          "- Genetic counseling status\n" +
          "- All denial reasons with citations\n\n" +
          "For citations use:\n" +
          "- documentId: 'clinical', documentName: 'Clinical Genetics Note' for the clinical document\n" +
          "- documentId: 'requisition', documentName: 'Test Requisition' for the requisition\n" +
          "- section: the specific section name (e.g. 'sections.assessment', 'priorDetermination')\n" +
          "- excerpt: a short verbatim quote from the source text",
      },
    ],
    tools: { readDocument, getDocumentSection },
    maxSteps: 5,
    experimental_output: Output.object({ schema: CaseAnalysisSchema }),
  });

  return result.experimental_output;
}
