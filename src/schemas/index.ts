/**
 * Schema Barrel Export
 *
 * All Zod schemas and derived TypeScript types for Appealo.
 * Import from "@/schemas" anywhere in the project.
 */

// Shared primitives
export { CitationSchema, CaseMetadataSchema, type Citation, type CaseMetadata } from "./common";

// Agent outputs
export {
  // Policy Agent
  PolicyCriterionSchema,
  PolicyAnalysisSchema,
  type PolicyCriterion,
  type PolicyAnalysis,

  // Case Agent
  ClinicalFindingSchema,
  PriorTestSchema,
  DenialReasonSchema,
  CaseAnalysisSchema,
  type ClinicalFinding,
  type PriorTest,
  type DenialReason,
  type CaseAnalysis,

  // Analysis Agent
  SupportingEvidenceSchema,
  CriterionAnalysisSchema,
  DenialRebuttalSchema,
  AnalysisResultSchema,
  type SupportingEvidence,
  type CriterionAnalysis,
  type DenialRebuttal,
  type AnalysisResult,
} from "./analysis";

// Appeal Agent
export { AppealDraftSchema, type AppealDraft } from "./appeal";
