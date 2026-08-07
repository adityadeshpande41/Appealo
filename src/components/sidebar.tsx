"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  FileText,
  User,
  Building2,
  TestTube,
  ShieldAlert,
  Play,
  Loader2,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Copy,
  Download,
  ChevronDown,
  ChevronRight,
  Pencil,
  Eye,
} from "lucide-react";
import type { PolicyAnalysis, CaseAnalysis, AnalysisResult, AppealDraft, CriterionAnalysis, DenialRebuttal } from "@/schemas";
import { friendlySectionLabel } from "@/lib/helpers";
import { LetterPreview } from "./letter-preview";

// ─── Props ────────────────────────────────────────────────────────────────────

interface SidebarProps {
  analyzeResult: { policy: PolicyAnalysis; caseData: CaseAnalysis; analysis: AnalysisResult } | null;
  analyzing: boolean;
  analyzeError: string | null;
  onAnalyze: () => void;
  appeal: AppealDraft | null;
  generatingAppeal: boolean;
  appealError: string | null;
  onGenerateAppeal: () => void;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Sidebar({
  analyzeResult,
  analyzing,
  analyzeError,
  onAnalyze,
  appeal,
  generatingAppeal,
  appealError,
  onGenerateAppeal,
}: SidebarProps) {
  const caseData = analyzeResult?.caseData;
  const analysis = analyzeResult?.analysis;

  return (
    <aside className="w-72 shrink-0 overflow-y-auto border-r border-gray-200 bg-white p-4">
      {/* Analyze Button */}
      <div className="mb-4">
        <button
          onClick={onAnalyze}
          disabled={analyzing}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          {analyzing ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Reviewing policy and clinical documentation...
            </>
          ) : analyzeResult ? (
            <>
              <Play size={14} />
              Re-analyze Case
            </>
          ) : (
            <>
              <Play size={14} />
              Analyze Case
            </>
          )}
        </button>
        {analyzeError && (
          <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
            <AlertCircle size={12} /> {analyzeError}
          </p>
        )}
      </div>

      {/* Case Info — shows real data when available, placeholder otherwise */}
      <CaseInfoSection caseData={caseData} />

      {/* Documents */}
      <DocumentsSection analyzed={!!analyzeResult} />

      {/* Denial Reasons */}
      <DenialReasonsSection analysis={analysis} caseData={caseData} />

      {/* Policy Criteria */}
      <CriteriaSection analysis={analysis} />

      {/* Appeal Section */}
      {analyzeResult && (
        <AppealSection
          analysis={analysis!}
          caseData={caseData!}
          appeal={appeal}
          generating={generatingAppeal}
          error={appealError}
          onGenerate={onGenerateAppeal}
        />
      )}
    </aside>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CaseInfoSection({ caseData }: { caseData?: CaseAnalysis }) {
  const meta = caseData?.metadata;
  return (
    <div className="mb-6">
      <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
        Case
      </h2>
      <div className="rounded-xl bg-gray-50 p-3.5">
        <p className="font-mono text-xs font-semibold text-brand-600">
          {meta?.authorizationNumber ?? "AUTH-5540912"}
        </p>
        <p className="mt-1.5 text-sm font-semibold text-gray-800">
          {meta?.testName ?? "Whole Exome Sequencing — Trio"}
        </p>
        <div className="mt-3 space-y-1.5 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <User size={12} />
            <span>{meta ? `${meta.patientName} · ${meta.patientAge}` : "John Q. Doe · 3 yrs 4 mo"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 size={12} />
            <span>{meta?.payer ?? "UnitedHealthcare Commercial"}</span>
          </div>
          <div className="flex items-center gap-2">
            <TestTube size={12} />
            <span>
              {meta ? meta.cptCodes.map((c) => c.code).join(", ") : "CPT 0214U, 0215U"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldAlert size={12} />
            <span className="text-red-600">
              Denied{meta ? ` — ${meta.determinationDate}` : " — 2026-07-10"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentsSection({ analyzed }: { analyzed: boolean }) {
  return (
    <div className="mb-6">
      <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
        Case Packet
      </h2>
      <div className="space-y-2">
        <DocumentItem title="Payer Medical Policy" detail="2026T0589AA · WES/WGS" reviewed={analyzed} />
        <DocumentItem title="Test Requisition" detail="REQ-2026-0004821 · incl. denial" reviewed={analyzed} />
        <DocumentItem title="Clinical Genetics Note" detail="DOC-55019 · Jane Roe, MD" reviewed={analyzed} />
      </div>
    </div>
  );
}

function DenialReasonsSection({ analysis, caseData }: { analysis?: AnalysisResult; caseData?: CaseAnalysis }) {
  // Use denial reasons from case data if available
  const reasons = caseData?.denialReasons;
  return (
    <div className="mb-6">
      <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
        Denial Reasons
      </h2>
      <div className="space-y-2">
        {reasons ? (
          reasons.map((r) => (
            <div key={r.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-medium text-amber-800">
                ({r.id}) {r.payerStatement}
              </p>
              {r.relatedCriterionId && (
                <p className="mt-1 text-[10px] text-amber-600">
                  Related to Criterion {r.relatedCriterionId}
                </p>
              )}
            </div>
          ))
        ) : (
          <>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-medium text-amber-800">
                (1) No prior targeted/single-gene testing
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-medium text-amber-800">
                (2) Insufficient phenotypic criteria
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CriteriaSection({ analysis }: { analysis?: AnalysisResult }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="mb-6">
      <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
        Policy Criteria
      </h2>
      {analysis ? (
        <div className="space-y-1">
          {analysis.criteria.map((c) => (
            <CriterionRow
              key={c.criterionId}
              criterion={c}
              expanded={expandedId === c.criterionId}
              onToggle={() => setExpandedId(expandedId === c.criterionId ? null : c.criterionId)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-1">
          {["A", "B", "C", "D", "E"].map((id) => (
            <div key={id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs">
              <span className="flex size-4 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-400">
                ?
              </span>
              <span className="text-gray-400">Criterion {id}</span>
              <span className="ml-auto text-gray-300">Pending</span>
            </div>
          ))}
          <p className="mt-2 text-[10px] text-gray-400">
            Click &quot;Analyze Case&quot; to evaluate criteria
          </p>
        </div>
      )}
    </div>
  );
}

function CriterionRow({ criterion, expanded, onToggle }: { criterion: CriterionAnalysis; expanded: boolean; onToggle: () => void }) {
  const statusIcon = {
    met: <CheckCircle2 size={12} className="text-green-600" />,
    not_met: <XCircle size={12} className="text-red-600" />,
    unclear: <HelpCircle size={12} className="text-amber-500" />,
  }[criterion.status];

  const statusColor = {
    met: "text-green-600",
    not_met: "text-red-600",
    unclear: "text-amber-500",
  }[criterion.status];

  return (
    <div>
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-gray-50"
      >
        <span className="flex size-4 items-center justify-center">{statusIcon}</span>
        <span className="text-gray-600">Criterion {criterion.criterionId}</span>
        <span className={`ml-auto ${statusColor} font-medium`}>
          {criterion.status === "not_met" ? "Not Met" : criterion.status.charAt(0).toUpperCase() + criterion.status.slice(1)}
        </span>
        {expanded ? <ChevronDown size={12} className="text-gray-400" /> : <ChevronRight size={12} className="text-gray-400" />}
      </button>

      {expanded && (
        <div className="ml-6 mt-1 space-y-2 border-l border-gray-200 pl-3 pb-2">
          {/* Policy requirement */}
          <div>
            <p className="text-[10px] font-semibold uppercase text-gray-400">Requirement</p>
            <p className="mt-0.5 text-xs text-gray-600">{criterion.policyRequirement}</p>
          </div>

          {/* Supporting evidence — source-backed */}
          {criterion.supportingEvidence.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase text-green-600">Source-backed evidence</p>
              {criterion.supportingEvidence.map((e, i) => (
                <div key={i} className="mt-1 rounded border border-gray-100 bg-gray-50 p-2">
                  <p className="text-xs text-gray-700">{e.finding}</p>
                  <p className="mt-0.5 text-[10px] text-brand-600">
                    {e.citation.documentName} · {friendlySectionLabel(e.citation.section)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Reasoning — Appealo inference */}
          <div>
            <p className="text-[10px] font-semibold uppercase text-purple-600">Appealo reasoning</p>
            <p className="mt-0.5 text-xs text-gray-600">{criterion.reasoning}</p>
          </div>

          {/* Missing evidence */}
          {criterion.missingEvidence && criterion.missingEvidence.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase text-amber-600">Missing evidence</p>
              <ul className="mt-0.5 list-disc pl-3 text-xs text-gray-600">
                {criterion.missingEvidence.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AppealSection({
  analysis,
  caseData,
  appeal,
  generating,
  error,
  onGenerate,
}: {
  analysis: AnalysisResult;
  caseData: CaseAnalysis;
  appeal: AppealDraft | null;
  generating: boolean;
  error: string | null;
  onGenerate: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const letterText = editing ? editText : (appeal?.fullText ?? "");

  const handleEdit = () => {
    if (!editing && appeal) {
      setEditText(appeal.fullText);
    }
    setEditing(!editing);
  };

  const handleCopy = async () => {
    const text = editing ? editText : appeal?.fullText;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const text = editing ? editText : appeal?.fullText;
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `appeal-${caseData.metadata.authorizationNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border-t border-gray-200 pt-4">
      <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
        Appeal Letter
      </h2>

      {!appeal && (
        <button
          onClick={onGenerate}
          disabled={generating}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700 transition hover:bg-brand-100 disabled:opacity-60"
        >
          {generating ? (
            <>
              <Loader2 size={12} className="animate-spin" />
              Preparing appeal letter...
            </>
          ) : (
            <>
              <FileText size={12} />
              Generate Appeal Letter
            </>
          )}
        </button>
      )}

      {error && (
        <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle size={12} /> {error}
        </p>
      )}

      {appeal && (
        <div className="mt-2 space-y-2">
          <p className="text-xs text-gray-500">{appeal.summary}</p>
          <div className="flex flex-wrap gap-1">
            <button onClick={() => setPreviewOpen(true)} className="rounded border border-brand-200 bg-brand-50 px-2 py-1 text-[10px] font-medium text-brand-700 hover:bg-brand-100">
              <Eye size={10} className="inline mr-1" />Preview
            </button>
            <button onClick={handleEdit} className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600 hover:bg-gray-50">
              <Pencil size={10} className="inline mr-1" />{editing ? "Done" : "Edit"}
            </button>
            <button onClick={handleCopy} className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600 hover:bg-gray-50">
              <Copy size={10} className="inline mr-1" />{copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={handleDownload} className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600 hover:bg-gray-50">
              <Download size={10} className="inline mr-1" />Download
            </button>
            <button onClick={onGenerate} disabled={generating} className="rounded border border-gray-200 px-2 py-1 text-[10px] text-gray-600 hover:bg-gray-50 disabled:opacity-50">
              {generating ? <Loader2 size={10} className="inline animate-spin" /> : "Regenerate"}
            </button>
          </div>
          {editing ? (
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="h-48 w-full resize-y rounded border border-gray-200 bg-gray-50 p-2 font-mono text-[10px] leading-relaxed text-gray-700 outline-none focus:border-brand-300"
            />
          ) : (
            <div className="prose prose-xs max-h-48 max-w-none overflow-y-auto rounded border border-gray-200 bg-gray-50 p-2 prose-headings:text-xs prose-headings:font-semibold prose-headings:text-gray-800 prose-p:text-[10px] prose-p:leading-relaxed prose-p:text-gray-700 prose-strong:text-gray-800 prose-li:text-[10px] prose-li:text-gray-700">
              <ReactMarkdown>{appeal.fullText}</ReactMarkdown>
            </div>
          )}
        </div>
      )}

      {/* Full-page letter preview modal */}
      {appeal && (
        <LetterPreview
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          fullText={editing ? editText : appeal.fullText}
          authorizationNumber={caseData.metadata.authorizationNumber}
        />
      )}
    </div>
  );
}

function DocumentItem({ title, detail, reviewed }: { title: string; detail: string; reviewed?: boolean }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-gray-100 bg-gray-50 p-2.5">
      <FileText size={14} className={`mt-0.5 shrink-0 ${reviewed ? "text-green-500" : "text-brand-500"}`} />
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-700">{title}</p>
        <p className="text-[10px] text-gray-400">{detail}</p>
      </div>
      {reviewed && (
        <span className="text-[9px] font-medium text-green-600">Reviewed</span>
      )}
    </div>
  );
}
