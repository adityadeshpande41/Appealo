/**
 * Deterministic utility helpers for Appealo.
 * No LLM calls — pure TypeScript logic.
 */

import type { Citation, CaseAnalysis, PolicyAnalysis, AnalysisResult } from "@/schemas";

// ─────────────────────────────────────────────────────────────────────────────
// Friendly Citation Labels
// ─────────────────────────────────────────────────────────────────────────────

/** Map internal section paths to user-friendly display names */
const SECTION_LABELS: Record<string, string> = {
  "sections.reasonForReferral": "Reason for Referral",
  "sections.historyOfPresentIllness": "History of Present Illness",
  "sections.developmentalHistory": "Developmental History",
  "sections.priorDiagnosticWorkup": "Prior Diagnostic Workup",
  "sections.familyHistory": "Family History",
  "sections.physicalExam": "Physical Exam",
  "sections.developmentalAssessment": "Developmental Assessment",
  "sections.assessment": "Assessment",
  "sections.medicalManagementImpact": "Medical Management Impact",
  "sections.plan": "Plan",
  "sections.geneticCounseling": "Genetic Counseling",
  "priorDetermination": "Prior Determination",
  "priorDetermination.appealRights": "Appeal Rights",
  "Coverage Rationale": "Coverage Rationale",
  "Definitions": "Definitions",
  "Applicable Codes": "Applicable Codes",
};

/** Convert a raw section path to a user-friendly label */
export function friendlySectionLabel(section: string): string {
  return SECTION_LABELS[section] ?? section.replace("sections.", "").replace(/([A-Z])/g, " $1").trim();
}

/** Format a citation for display: "Document Name · Section" */
export function formatCitationLabel(citation: Citation): string {
  return `${citation.documentName} · ${friendlySectionLabel(citation.section)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Citation Validation
// ─────────────────────────────────────────────────────────────────────────────

const VALID_DOCUMENT_IDS = ["policy", "requisition", "clinical"];

/** Lightweight validation that a citation has required fields and a known documentId */
export function isCitationValid(citation: Citation): boolean {
  return (
    VALID_DOCUMENT_IDS.includes(citation.documentId) &&
    citation.documentName.length > 0 &&
    citation.section.length > 0 &&
    citation.excerpt.length > 0
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Policy Effective-Date Check
// ─────────────────────────────────────────────────────────────────────────────

export type DateCheckResult = {
  status: "applicable" | "not_verifiable" | "potentially_inapplicable";
  message: string;
  policyEffectiveDate: string | null;
  serviceDate: string | null;
};

/**
 * Deterministic comparison of policy effective date vs. service/order date.
 * Returns a simple applicability assessment without LLM involvement.
 */
export function checkPolicyDateApplicability(
  policy: PolicyAnalysis,
  caseData: CaseAnalysis
): DateCheckResult {
  const policyDateStr = policy.effectiveDate; // e.g. "July 1, 2026"
  const orderDate = caseData.metadata.determinationDate; // e.g. "2026-07-10"

  // Try to parse the policy effective date
  const policyDate = new Date(policyDateStr);
  const isPolicyDateValid = !isNaN(policyDate.getTime());

  if (!isPolicyDateValid) {
    return {
      status: "not_verifiable",
      message: "Unable to verify policy applicability — policy effective date could not be parsed.",
      policyEffectiveDate: policyDateStr,
      serviceDate: orderDate || null,
    };
  }

  // Use the determination date or order date as the relevant service date
  // (the requisition has orderDate "2026-07-02")
  if (!orderDate) {
    return {
      status: "not_verifiable",
      message: "Unable to verify policy applicability — service date unavailable.",
      policyEffectiveDate: policyDateStr,
      serviceDate: null,
    };
  }

  const serviceDate = new Date(orderDate);
  if (isNaN(serviceDate.getTime())) {
    return {
      status: "not_verifiable",
      message: "Unable to verify policy applicability — service date could not be parsed.",
      policyEffectiveDate: policyDateStr,
      serviceDate: orderDate,
    };
  }

  // Compare: policy must be effective on or before the service date
  if (policyDate <= serviceDate) {
    return {
      status: "applicable",
      message: `Policy was effective (${policyDateStr}) on the determination date (${orderDate}).`,
      policyEffectiveDate: policyDateStr,
      serviceDate: orderDate,
    };
  } else {
    return {
      status: "potentially_inapplicable",
      message: `Policy effective date (${policyDateStr}) appears later than the relevant service date (${orderDate}).`,
      policyEffectiveDate: policyDateStr,
      serviceDate: orderDate,
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Missing Evidence Aggregation
// ─────────────────────────────────────────────────────────────────────────────

export type MissingEvidenceItem = {
  criterionId: string;
  description: string;
};

/** Collect all missing evidence items from the analysis */
export function getMissingEvidence(analysis: AnalysisResult): MissingEvidenceItem[] {
  const items: MissingEvidenceItem[] = [];
  for (const c of analysis.criteria) {
    if (c.missingEvidence && c.missingEvidence.length > 0) {
      for (const desc of c.missingEvidence) {
        items.push({ criterionId: c.criterionId, description: desc });
      }
    }
  }
  return items;
}
