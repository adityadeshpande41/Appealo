/**
 * Common Schemas — shared primitives used across all agents.
 *
 * Citation is the foundational type: it travels from document extraction
 * through analysis all the way to the UI. Every fact in Appealo should
 * carry a citation back to its source.
 */

import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Citation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A reference to a specific passage in one of the three case documents.
 * No page numbers — our source files don't have reliable pagination.
 * We identify location by document + section name.
 */
export const CitationSchema = z.object({
  /** Stable document identifier: "policy" | "requisition" | "clinical-document" */
  documentId: z.string(),

  /** Human-readable name shown in the UI (e.g. "Clinical Genetics Note") */
  documentName: z.string(),

  /** Section or field within the document (e.g. "Assessment", "Prior Determination") */
  section: z.string(),

  /** Short verbatim excerpt from the source that supports the claim */
  excerpt: z.string(),
});

export type Citation = z.infer<typeof CitationSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Case Metadata
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Flat reference data extracted deterministically from requisition.json.
 * Used by the Appeal Agent for letter headers and by the UI sidebar.
 */
export const CaseMetadataSchema = z.object({
  // Patient
  patientName: z.string(),
  patientDob: z.string(),
  patientAge: z.string(),
  patientSex: z.string(),
  patientMrn: z.string(),

  // Insurance
  payer: z.string(),
  planName: z.string(),
  memberId: z.string(),
  groupNumber: z.string(),

  // Ordering provider
  providerName: z.string(),
  providerCredentials: z.string(),
  providerSpecialty: z.string(),
  providerNpi: z.string(),
  providerPractice: z.string(),
  providerAddress: z.string(),
  providerPhone: z.string(),
  providerFax: z.string(),

  // Test
  testName: z.string(),
  testMethodology: z.string(),
  cptCodes: z.array(
    z.object({
      code: z.string(),
      role: z.string(),
      description: z.string(),
    })
  ),

  // Authorization & appeal
  requisitionId: z.string(),
  authorizationNumber: z.string(),
  determinationDate: z.string(),
  citedPolicyNumber: z.string(),
  appealDeadline: z.string(),
  appealSubmitTo: z.object({
    attention: z.string(),
    address: z.string(),
    fax: z.string(),
  }),
});

export type CaseMetadata = z.infer<typeof CaseMetadataSchema>;
