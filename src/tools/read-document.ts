/**
 * readDocument Tool
 *
 * A deterministic Vercel AI SDK tool that reads one of the three case files
 * from the local data/ directory. No LLM involvement — just file I/O.
 *
 * Why deterministic: The case packet is fixed. There is no search, ranking,
 * or dynamic retrieval. The tool maps a known document ID to a local file
 * and returns its content verbatim.
 *
 * Document ID → File mapping:
 *   "policy"   → data/policy.md
 *   "requisition" → data/requisition.json
 *   "clinical" → data/clinical-document.json
 *
 * Agents use this tool to read full documents when they need broad context.
 * The returned content (plus the document ID and section name) gives agents
 * enough information to construct Citations later.
 */

import { tool } from "ai";
import { z } from "zod";
import { readPolicyFile, readRequisitionFile, readClinicalDocumentFile } from "@/lib/case-data";

/** Maps valid document IDs to their metadata and reader functions. */
const DOCUMENTS = {
  policy: {
    name: "UHC Medical Policy 2026T0589AA — Whole Exome and Whole Genome Sequencing",
    read: () => readPolicyFile(),
  },
  requisition: {
    name: "Test Requisition REQ-2026-0004821",
    read: () => JSON.stringify(readRequisitionFile(), null, 2),
  },
  clinical: {
    name: "Clinical Genetics Consultation Note — DOC-55019",
    read: () => JSON.stringify(readClinicalDocumentFile(), null, 2),
  },
} as const;

type DocumentId = keyof typeof DOCUMENTS;

const VALID_IDS = Object.keys(DOCUMENTS) as DocumentId[];

export const readDocument = tool({
  description:
    "Read one of the three case packet documents by ID. " +
    "Valid IDs: 'policy' (payer medical policy), 'requisition' (test order + denial), " +
    "'clinical' (genetics consultation note). Returns the full document content.",
  parameters: z.object({
    documentId: z
      .enum(["policy", "requisition", "clinical"])
      .describe("The document to read: 'policy', 'requisition', or 'clinical'"),
  }),
  execute: async ({ documentId }) => {
    const doc = DOCUMENTS[documentId];
    if (!doc) {
      throw new Error(
        `Invalid documentId "${documentId}". Valid IDs: ${VALID_IDS.join(", ")}`
      );
    }

    return {
      documentId,
      documentName: doc.name,
      content: doc.read(),
    };
  },
});
