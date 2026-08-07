/**
 * getDocumentSection Tool
 *
 * A deterministic Vercel AI SDK tool that retrieves a specific section
 * from one of the three case documents. No LLM involvement.
 *
 * For policy.md (markdown): splits by ## headings and matches the section name.
 * For JSON files: looks up the top-level key (or nested path like "sections.assessment")
 *   and returns the matching value serialized as readable text.
 *
 * This gives agents focused context without loading entire documents.
 * The section name returned can be used directly as the `section` field in a Citation.
 */

import { tool } from "ai";
import { z } from "zod";
import { readPolicyFile, readRequisitionFile, readClinicalDocumentFile } from "@/lib/case-data";

// ─────────────────────────────────────────────────────────────────────────────
// Section extraction helpers (no LLM — pure string/object operations)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extracts a section from the policy markdown by matching ## headings.
 * Returns the content between the matched heading and the next heading of same/higher level.
 */
function getPolicySection(sectionName: string): string | null {
  const content = readPolicyFile();
  const lines = content.split("\n");
  const normalizedQuery = sectionName.toLowerCase().trim();

  let capturing = false;
  let captured: string[] = [];
  let matchedHeadingLevel = 0;

  for (const line of lines) {
    // Check if this line is a markdown heading
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);

    if (headingMatch) {
      const level = headingMatch[1].length;
      const title = headingMatch[2].toLowerCase().trim();

      if (capturing) {
        // Stop if we hit a heading at the same or higher level
        if (level <= matchedHeadingLevel) break;
      }

      if (!capturing && title.includes(normalizedQuery)) {
        capturing = true;
        matchedHeadingLevel = level;
        captured.push(line);
        continue;
      }
    }

    if (capturing) {
      captured.push(line);
    }
  }

  return captured.length > 0 ? captured.join("\n").trim() : null;
}

/**
 * Resolves a dot-path (e.g. "sections.assessment" or "priorDetermination")
 * against a parsed JSON object and returns the value.
 */
function getJsonSection(obj: Record<string, unknown>, path: string): unknown | null {
  const parts = path.split(".");
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== "object") {
      return null;
    }
    current = (current as Record<string, unknown>)[part] ?? null;
    if (current === null) return null;
  }

  return current;
}

/**
 * Lists available sections for a given document.
 * Used as a fallback message when the requested section isn't found.
 */
function getAvailableSections(documentId: string): string[] {
  switch (documentId) {
    case "policy":
      return [
        "Application",
        "Coverage Rationale",
        "Whole Exome Sequencing (WES) or Whole Genome Sequencing (WGS)",
        "Not Medically Necessary",
        "Medical Records Documentation Used for Reviews",
        "Definitions",
        "Applicable Codes",
      ];
    case "requisition":
      return [
        "patient",
        "insurance",
        "orderingProvider",
        "test",
        "indication",
        "geneticCounseling",
        "priorDetermination",
        "priorDetermination.appealRights",
      ];
    case "clinical":
      return [
        "author",
        "patient",
        "sections.reasonForReferral",
        "sections.historyOfPresentIllness",
        "sections.developmentalHistory",
        "sections.priorDiagnosticWorkup",
        "sections.familyHistory",
        "sections.physicalExam",
        "sections.developmentalAssessment",
        "sections.assessment",
        "sections.medicalManagementImpact",
        "sections.plan",
        "sections.geneticCounseling",
      ];
    default:
      return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Tool definition
// ─────────────────────────────────────────────────────────────────────────────

export const getDocumentSection = tool({
  description:
    "Get a specific section from a case document. " +
    "For 'policy': use heading names like 'Coverage Rationale' or 'Definitions'. " +
    "For 'requisition': use JSON paths like 'priorDetermination' or 'test'. " +
    "For 'clinical': use JSON paths like 'sections.assessment' or 'sections.physicalExam'.",
  parameters: z.object({
    documentId: z
      .enum(["policy", "requisition", "clinical"])
      .describe("Which document to read from"),
    section: z
      .string()
      .describe(
        "The section to retrieve. For policy: a heading name. For JSON docs: a dot-path key."
      ),
  }),
  execute: async ({ documentId, section }) => {
    let result: unknown = null;

    if (documentId === "policy") {
      result = getPolicySection(section);
    } else if (documentId === "requisition") {
      const data = readRequisitionFile() as Record<string, unknown>;
      result = getJsonSection(data, section);
    } else if (documentId === "clinical") {
      const data = readClinicalDocumentFile() as Record<string, unknown>;
      result = getJsonSection(data, section);
    }

    // If nothing found, return available sections to guide the agent
    if (result === null || result === undefined) {
      return {
        documentId,
        section,
        found: false,
        content: null,
        availableSections: getAvailableSections(documentId),
        message: `Section "${section}" not found. See availableSections for valid options.`,
      };
    }

    // Serialize the result for readability
    const content =
      typeof result === "string" ? result : JSON.stringify(result, null, 2);

    return {
      documentId,
      section,
      found: true,
      content,
    };
  },
});
