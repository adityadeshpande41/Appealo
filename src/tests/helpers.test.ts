/**
 * Unit tests for deterministic helpers.
 * These do not require an API key — they test pure TypeScript logic.
 *
 * Run with: npx tsx src/tests/helpers.test.ts
 */

import { friendlySectionLabel, formatCitationLabel, isCitationValid, checkPolicyDateApplicability, getMissingEvidence } from "../lib/helpers";
import type { Citation, PolicyAnalysis, CaseAnalysis, AnalysisResult } from "../schemas";

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string) {
  if (condition) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.log(`  ✗ FAIL: ${label}`);
    failed++;
  }
}

// ─── Friendly Section Labels ──────────────────────────────────────────────────

console.log("\n═══ Friendly Section Labels ═══");
assert(friendlySectionLabel("sections.physicalExam") === "Physical Exam", "physicalExam → Physical Exam");
assert(friendlySectionLabel("sections.developmentalAssessment") === "Developmental Assessment", "developmentalAssessment → Developmental Assessment");
assert(friendlySectionLabel("sections.medicalManagementImpact") === "Medical Management Impact", "medicalManagementImpact → Medical Management Impact");
assert(friendlySectionLabel("sections.assessment") === "Assessment", "sections.assessment → Assessment");
assert(friendlySectionLabel("priorDetermination") === "Prior Determination", "priorDetermination → Prior Determination");
assert(friendlySectionLabel("Coverage Rationale") === "Coverage Rationale", "Coverage Rationale stays");

// ─── Citation Validation ──────────────────────────────────────────────────────

console.log("\n═══ Citation Validation ═══");

const validCitation: Citation = {
  documentId: "clinical",
  documentName: "Clinical Genetics Note",
  section: "sections.assessment",
  excerpt: "Some quoted text.",
};

const invalidCitation: Citation = {
  documentId: "unknown-doc",
  documentName: "Clinical Genetics Note",
  section: "sections.assessment",
  excerpt: "Some text.",
};

const emptyCitation: Citation = {
  documentId: "clinical",
  documentName: "Clinical Genetics Note",
  section: "",
  excerpt: "Text.",
};

assert(isCitationValid(validCitation) === true, "valid citation passes");
assert(isCitationValid(invalidCitation) === false, "unknown documentId fails");
assert(isCitationValid(emptyCitation) === false, "empty section fails");

// ─── Format Citation Label ────────────────────────────────────────────────────

console.log("\n═══ Format Citation Label ═══");
assert(
  formatCitationLabel(validCitation) === "Clinical Genetics Note · Assessment",
  "formats correctly"
);

// ─── Policy Date Applicability ────────────────────────────────────────────────

console.log("\n═══ Policy Date Applicability ═══");

const mockPolicy = { effectiveDate: "July 1, 2026" } as PolicyAnalysis;
const mockCaseApplicable = { metadata: { determinationDate: "2026-07-10" } } as CaseAnalysis;
const mockCaseEarly = { metadata: { determinationDate: "2026-06-15" } } as CaseAnalysis;
const mockCaseNoDate = { metadata: { determinationDate: "" } } as CaseAnalysis;

const result1 = checkPolicyDateApplicability(mockPolicy, mockCaseApplicable);
assert(result1.status === "applicable", "policy effective before determination → applicable");

const result2 = checkPolicyDateApplicability(mockPolicy, mockCaseEarly);
assert(result2.status === "potentially_inapplicable", "policy effective after service → potentially inapplicable");

const result3 = checkPolicyDateApplicability(mockPolicy, mockCaseNoDate);
assert(result3.status === "not_verifiable", "no service date → not verifiable");

// ─── Missing Evidence Aggregation ─────────────────────────────────────────────

console.log("\n═══ Missing Evidence ═══");

const mockAnalysisNoGaps = {
  criteria: [
    { criterionId: "A", missingEvidence: null },
    { criterionId: "B", missingEvidence: null },
  ],
} as unknown as AnalysisResult;

const mockAnalysisWithGaps = {
  criteria: [
    { criterionId: "A", missingEvidence: null },
    { criterionId: "B", missingEvidence: ["Documentation of management impact"] },
    { criterionId: "C", missingEvidence: ["Targeted panel test result"] },
  ],
} as unknown as AnalysisResult;

assert(getMissingEvidence(mockAnalysisNoGaps).length === 0, "no gaps returns empty");
const gaps = getMissingEvidence(mockAnalysisWithGaps);
assert(gaps.length === 2, "two gaps found");
assert(gaps[0].criterionId === "B", "first gap is criterion B");
assert(gaps[1].criterionId === "C", "second gap is criterion C");

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n═══ Results: ${passed} passed, ${failed} failed ═══\n`);
if (failed > 0) process.exit(1);
