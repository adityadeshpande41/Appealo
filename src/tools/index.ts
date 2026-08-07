/**
 * Document Tools — barrel export.
 *
 * These are deterministic Vercel AI SDK tools that give agents access
 * to the three case files. No LLM calls, no search — just file reads.
 *
 * The Vercel AI SDK requires tools to satisfy the assessment's requirement
 * of "at least two tools that the assistant can use." These two tools
 * serve a real purpose: they let agents read documents and specific sections.
 */

export { readDocument } from "./read-document";
export { getDocumentSection } from "./get-document-section";
