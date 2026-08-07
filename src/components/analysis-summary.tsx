"use client";

import {
  X,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Info,
} from "lucide-react";
import type { PolicyAnalysis, CaseAnalysis, AnalysisResult, AppealDraft } from "@/schemas";
import { checkPolicyDateApplicability, getMissingEvidence, type DateCheckResult } from "@/lib/helpers";

interface AnalysisSummaryProps {
  open: boolean;
  onClose: () => void;
  policy: PolicyAnalysis;
  caseData: CaseAnalysis;
  analysis: AnalysisResult;
  appeal: AppealDraft | null;
}

/**
 * Analysis Summary drawer/modal.
 * Shows a complete overview of what Appealo reviewed and concluded.
 * Uses existing visual language — no redesign.
 */
export function AnalysisSummary({
  open,
  onClose,
  policy,
  caseData,
  analysis,
  appeal,
}: AnalysisSummaryProps) {
  if (!open) return null;

  const meta = caseData.metadata;
  const dateCheck = checkPolicyDateApplicability(policy, caseData);
  const missingItems = getMissingEvidence(analysis);
  const metCount = analysis.criteria.filter((c) => c.status === "met").length;
  const totalCount = analysis.criteria.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
      <div className="relative mx-4 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          aria-label="Close summary"
        >
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold text-gray-900">Analysis Summary</h2>
        <p className="mt-1 text-xs text-gray-500">What Appealo reviewed and concluded</p>

        {/* Case */}
        <Section title="Case">
          <Row label="Patient" value={`${meta.patientName} · ${meta.patientAge}`} />
          <Row label="Requested test" value={meta.testName} />
          <Row label="Authorization" value={meta.authorizationNumber} />
          <Row label="Payer" value={`${meta.payer} · ${meta.planName}`} />
        </Section>

        {/* Documents Reviewed */}
        <Section title="Documents Reviewed">
          <DocRow name="Payer Medical Policy" detail={policy.policyNumber} />
          <DocRow name="Test Requisition" detail={meta.requisitionId} />
          <DocRow name="Clinical Genetics Note" detail="DOC-55019" />
        </Section>

        {/* Policy */}
        <Section title="Policy">
          <Row label="Policy number" value={policy.policyNumber} />
          <Row label="Effective date" value={policy.effectiveDate} />
          <DateApplicability check={dateCheck} />
        </Section>

        {/* Coverage Analysis */}
        <Section title="Coverage Analysis">
          <p className="mb-2 text-xs text-gray-600">
            <span className="font-semibold text-gray-800">{metCount} / {totalCount}</span> criteria supported
          </p>
          <div className="space-y-1">
            {analysis.criteria.map((c) => (
              <CriterionStatusRow key={c.criterionId} id={c.criterionId} status={c.status} />
            ))}
          </div>
        </Section>

        {/* Denial Analysis */}
        <Section title="Denial Analysis">
          <Row label="Denial reasons identified" value={String(caseData.denialReasons.length)} />
          <Row label="Evidence-backed rebuttals" value={String(analysis.denialRebuttals.length)} />
          <div className="mt-2 space-y-2">
            {analysis.denialRebuttals.map((r) => (
              <div key={r.denialReasonId} className="rounded-lg border border-gray-100 bg-gray-50 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-amber-600">Denial #{r.denialReasonId}</p>
                <p className="mt-1 text-xs text-gray-600">{r.payerStatement}</p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase text-green-600">Rebuttal</p>
                <p className="mt-0.5 text-xs text-gray-700">{r.rebuttalArgument}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Missing Evidence */}
        <Section title="Missing Evidence">
          {missingItems.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-green-700">
              <CheckCircle2 size={12} />
              No critical documentation gaps identified.
            </div>
          ) : (
            <div className="space-y-1">
              {missingItems.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-amber-700">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                  <span>Criterion {item.criterionId} — {item.description}</span>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Appeal Status */}
        <Section title="Appeal Status">
          {appeal ? (
            <div className="flex items-center gap-2 text-xs text-green-700">
              <CheckCircle2 size={12} />
              Draft generated and ready for review.
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Info size={12} />
              Not yet generated.
            </div>
          )}
        </Section>

        {/* How Appealo reached this result */}
        <Section title="How Appealo reached this result">
          <div className="space-y-1.5 text-xs text-gray-600">
            <StepRow step="1" text="Read source documents (policy, requisition, clinical note)" />
            <StepRow step="2" text="Extracted policy requirements and clinical evidence" />
            <StepRow step="3" text="Mapped documented evidence to each policy criterion" />
            <StepRow step="4" text="Determined criterion status based on available documentation" />
            <StepRow step="5" text="Constructed rebuttals grounded in documented evidence" />
          </div>
          <p className="mt-3 text-[10px] text-gray-400">
            Appealo reasoning is always shown separately from source-backed evidence.
            Final coverage determination remains with the payer.
          </p>
        </Section>
      </div>
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 border-t border-gray-100 pt-4">
      <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400">{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5 text-xs">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );
}

function DocRow({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="flex items-center gap-2 py-0.5 text-xs">
      <CheckCircle2 size={12} className="text-green-500" />
      <span className="text-gray-700">{name}</span>
      <span className="ml-auto text-gray-400">{detail}</span>
    </div>
  );
}

function CriterionStatusRow({ id, status }: { id: string; status: "met" | "not_met" | "unclear" }) {
  const icon = {
    met: <CheckCircle2 size={12} className="text-green-600" />,
    not_met: <XCircle size={12} className="text-red-600" />,
    unclear: <HelpCircle size={12} className="text-amber-500" />,
  }[status];

  const label = {
    met: "Met",
    not_met: "Not Met",
    unclear: "Unclear",
  }[status];

  return (
    <div className="flex items-center gap-2 text-xs">
      {icon}
      <span className="text-gray-600">Criterion {id}</span>
      <span className="ml-auto font-medium text-gray-700">{label}</span>
    </div>
  );
}

function DateApplicability({ check }: { check: DateCheckResult }) {
  const icon = {
    applicable: <CheckCircle2 size={12} className="text-green-600" />,
    not_verifiable: <HelpCircle size={12} className="text-amber-500" />,
    potentially_inapplicable: <AlertTriangle size={12} className="text-red-500" />,
  }[check.status];

  return (
    <div className="mt-1 flex items-center gap-2 text-xs">
      {icon}
      <span className="text-gray-600">{check.message}</span>
    </div>
  );
}

function StepRow({ step, text }: { step: string; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[9px] font-bold text-brand-700">
        {step}
      </span>
      <span>{text}</span>
    </div>
  );
}
