/**
 * Analysis Schemas — structured outputs for Policy Agent, Case Agent, and Analysis Agent.
 *
 * Data flows:
 *   Policy Agent  → PolicyAnalysis
 *   Case Agent    → CaseAnalysis (includes metadata, clinical findings, denial reasons)
 *   Analysis Agent → AnalysisResult (criterion analyses + denial rebuttals)
 */

import { z } from "zod";
import { CitationSchema, CaseMetadataSchema } from "./common";

// ─────────────────────────────────────────────────────────────────────────────
// Policy Agent Output
// ─────────────────────────────────────────────────────────────────────────────

/** A single medical-necessity criterion extracted from the policy. */
export const PolicyCriterionSchema = z.object({
  /** Criterion label as it appears in the policy (e.g. "A", "B", "C", "D", "E") */
  id: z.string(),

  /** Full requirement text from the policy */
  requirement: z.string(),

  /** What kind of evidence would satisfy this criterion */
  evidenceNeeded: z.string(),

  /** Citation to where this criterion appears in the policy document */
  citation: CitationSchema,
});

export const PolicyAnalysisSchema = z.object({
  policyNumber: z.string(),
  policyTitle: z.string(),
  effectiveDate: z.string(),
  lineOfBusiness: z.string(),

  /**
   * How the criteria relate to each other.
   * For this policy: "ALL" — every criterion A–E must be satisfied.
   */
  criteriaLogic: z.enum(["ALL", "ANY"]),

  /** The extracted criteria */
  criteria: z.array(PolicyCriterionSchema),

  /** Requirements beyond A–E (e.g. genetic counseling, outpatient setting) */
  additionalRequirements: z.array(z.string()),
});

export type PolicyCriterion = z.infer<typeof PolicyCriterionSchema>;
export type PolicyAnalysis = z.infer<typeof PolicyAnalysisSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Case Agent Output
// ─────────────────────────────────────────────────────────────────────────────

/** A clinical finding documented in the patient record. */
export const ClinicalFindingSchema = z.object({
  /** Concise name of the finding */
  finding: z.string(),

  /** Additional detail or context */
  detail: z.string(),

  /**
   * Nature of the evidence:
   * - "objective": measured or directly observed
   * - "documented_assessment": physician's clinical judgment in the note
   * - "historical": reported history (e.g. milestones per family)
   */
  evidenceType: z.enum(["objective", "documented_assessment", "historical"]),

  /** Citation to the source document section */
  citation: CitationSchema,
});

/** A prior diagnostic test and its result. */
export const PriorTestSchema = z.object({
  testName: z.string(),
  date: z.string(),
  result: z.string(),
  citation: CitationSchema,
});

/** A denial reason extracted from the payer's determination. */
export const DenialReasonSchema = z.object({
  /** Sequential identifier (1, 2, ...) */
  id: z.number(),

  /** The payer's stated reason in their own words */
  payerStatement: z.string(),

  /**
   * Which criterion this denial reason appears to challenge (e.g. "C", "E").
   * null if the mapping isn't clear from the denial text alone.
   */
  relatedCriterionId: z.string().nullable(),

  /** Citation to the denial text in the requisition */
  citation: CitationSchema,
});

/**
 * The Case Agent's complete output — one cohesive object representing
 * everything known about this case: metadata, clinical facts, and denial.
 */
export const CaseAnalysisSchema = z.object({
  /** All case identifiers and reference data */
  metadata: CaseMetadataSchema,

  /** Summary of the patient's clinical picture */
  patientSummary: z.string(),

  /** Structured clinical findings from the record */
  clinicalFindings: z.array(ClinicalFindingSchema),

  /** Prior diagnostic testing and results */
  priorTesting: z.array(PriorTestSchema),

  /** The physician's stated medical management impact (critical for criterion B) */
  medicalManagementImpact: z.object({
    statement: z.string(),
    citation: CitationSchema,
  }),

  /** The physician's overall assessment/impression */
  physicianAssessment: z.object({
    statement: z.string(),
    citation: CitationSchema,
  }),

  /** Whether genetic counseling was documented */
  geneticCounselingDocumented: z.boolean(),

  /** The payer's denial reasons */
  denialReasons: z.array(DenialReasonSchema),

  /** High-level denial summary from the payer */
  denialSummary: z.string(),

  /** Full denial rationale text */
  denialRationale: z.string(),
});

export type ClinicalFinding = z.infer<typeof ClinicalFindingSchema>;
export type PriorTest = z.infer<typeof PriorTestSchema>;
export type DenialReason = z.infer<typeof DenialReasonSchema>;
export type CaseAnalysis = z.infer<typeof CaseAnalysisSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Analysis Agent Output
// ─────────────────────────────────────────────────────────────────────────────

/** A piece of evidence supporting a criterion determination. Always cited. */
export const SupportingEvidenceSchema = z.object({
  /** What was found in the document */
  finding: z.string(),

  /** Why this finding is relevant to the criterion */
  relevance: z.string(),

  /** Direct citation to the source (propagated from Case/Policy Agent output) */
  citation: CitationSchema,
});

/**
 * Per-criterion analysis — the core reasoning output.
 *
 * The UI displays this with a clear separation between:
 * - SOURCE-BACKED: supportingEvidence[] (each has a citation)
 * - APPEALO REASONING: the reasoning field (AI inference)
 */
export const CriterionAnalysisSchema = z.object({
  /** Which criterion (e.g. "A") */
  criterionId: z.string(),

  /** The policy requirement (copied from PolicyAnalysis for self-contained display) */
  policyRequirement: z.string(),

  /** Conclusion */
  status: z.enum(["met", "not_met", "unclear"]),

  /** Source-backed evidence supporting the determination */
  supportingEvidence: z.array(SupportingEvidenceSchema),

  /** Appealo's reasoning connecting evidence to the requirement */
  reasoning: z.string(),

  /** What documentation is missing or would strengthen the case (null if nothing) */
  missingEvidence: z.array(z.string()).nullable(),
});

/**
 * Rebuttal for a specific denial reason.
 * Produced by the Analysis Agent because it has access to both
 * policy requirements and clinical evidence.
 */
export const DenialRebuttalSchema = z.object({
  /** Which denial reason this rebuts (matches DenialReason.id) */
  denialReasonId: z.number(),

  /** The payer's original statement (for context) */
  payerStatement: z.string(),

  /** The policy requirement the payer is invoking */
  relevantPolicyRequirement: z.string(),

  /** Evidence that addresses the denial */
  supportingEvidence: z.array(SupportingEvidenceSchema),

  /** The rebuttal argument */
  rebuttalArgument: z.string(),
});

/**
 * The Analysis Agent's complete output — wraps criterion analyses and denial rebuttals.
 */
export const AnalysisResultSchema = z.object({
  /** Per-criterion analysis for each policy criterion */
  criteria: z.array(CriterionAnalysisSchema),

  /** Per-denial-reason rebuttal */
  denialRebuttals: z.array(DenialRebuttalSchema),
});

export type SupportingEvidence = z.infer<typeof SupportingEvidenceSchema>;
export type CriterionAnalysis = z.infer<typeof CriterionAnalysisSchema>;
export type DenialRebuttal = z.infer<typeof DenialRebuttalSchema>;
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
