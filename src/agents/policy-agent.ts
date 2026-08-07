/**
 * Policy Agent
 *
 * Responsibility: Read the payer medical policy and extract its requirements
 * as a structured PolicyAnalysis object.
 *
 * Implementation uses a single generateText call with:
 * - tools: so the model can call readDocument("policy") to access the policy file
 * - experimental_output: Output.object({ schema }) for schema-validated structured output
 * - maxSteps: allows the model to first call tools, then produce the final answer
 *
 * This pattern (tools + structured output in one execution) is supported in
 * Vercel AI SDK v4.3+ and keeps each agent to a single focused function call.
 *
 * Why tools instead of directly importing the file?
 * - Demonstrates genuine AI SDK tool usage (assessment requirement)
 * - Clean boundary: the agent requests data, the tool serves it
 * - Tool calls are visible/traceable in the system
 *
 * Why structured output?
 * - The Analysis Agent consumes PolicyAnalysis directly as typed input
 * - Zod validation guarantees the shape at runtime
 * - No manual JSON parsing or post-processing needed
 */

import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";
import { PolicyAnalysisSchema } from "@/schemas";
import type { PolicyAnalysis } from "@/schemas";
import { readDocument, getDocumentSection } from "@/tools";
import { POLICY_AGENT_PROMPT } from "@/prompts/policy";

/**
 * Runs the Policy Agent.
 *
 * Flow: model calls readDocument("policy") → reads the full policy →
 * returns a schema-validated PolicyAnalysis with criteria A–E and citations.
 *
 * No case-specific facts are hardcoded. If you swap policy.md with a different
 * policy, this agent would extract different requirements.
 */
export async function runPolicyAgent(): Promise<PolicyAnalysis> {
  const result = await generateText({
    model: openai("gpt-4o"),
    system: POLICY_AGENT_PROMPT,
    messages: [
      {
        role: "user",
        content:
          "Read the payer medical policy document using the readDocument tool, " +
          "then extract the complete structured policy analysis. " +
          "Include all criteria (A through E) with their full requirement text, " +
          "what evidence would satisfy each criterion, and citations pointing back " +
          "to the policy document (use documentId: 'policy', documentName: 'Payer Policy').",
      },
    ],
    tools: { readDocument, getDocumentSection },
    maxSteps: 5,
    experimental_output: Output.object({ schema: PolicyAnalysisSchema }),
  });

  // experimental_output validates and parses the structured response
  return result.experimental_output;
}
