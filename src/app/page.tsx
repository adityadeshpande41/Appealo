"use client";

import { useChat } from "@ai-sdk/react";
import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { ChatMessages } from "@/components/chat-messages";
import { ChatInput } from "@/components/chat-input";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import { AnalysisSummary } from "@/components/analysis-summary";
import type { PolicyAnalysis, CaseAnalysis, AnalysisResult, AppealDraft } from "@/schemas";

/** Shape returned by POST /api/analyze */
type AnalyzeResponse = {
  policy: PolicyAnalysis;
  caseData: CaseAnalysis;
  analysis: AnalysisResult;
};

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Analysis state — populated when user clicks "Analyze Case"
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Appeal state — shared between the button flow and chat flow.
  const [appeal, setAppeal] = useState<AppealDraft | null>(null);
  const [generatingAppeal, setGeneratingAppeal] = useState(false);
  const [appealError, setAppealError] = useState<string | null>(null);

  // Chat body includes the current case context so /api/chat can use it
  const chatBody = useMemo(
    () => ({
      policy: analyzeResult?.policy,
      caseData: analyzeResult?.caseData,
      analysis: analyzeResult?.analysis,
      appeal: appeal,
    }),
    [analyzeResult, appeal]
  );

  const { messages, input, handleInputChange, handleSubmit, isLoading, stop } =
    useChat({
      api: "/api/chat",
      maxSteps: 5,
      body: chatBody,
    });

  // ─── Sync chat-generated appeals to shared appeal state ─────────────────────
  const lastProcessedToolCallId = useRef<string | null>(null);

  useEffect(() => {
    const lastAssistantMessage = [...messages].reverse().find((m) => m.role === "assistant");
    if (!lastAssistantMessage?.parts) return;

    for (const part of lastAssistantMessage.parts) {
      if (
        part.type === "tool-invocation" &&
        part.toolInvocation.toolName === "generateAppealLetter" &&
        part.toolInvocation.state === "result" &&
        part.toolInvocation.result
      ) {
        const toolCallId = part.toolInvocation.toolCallId;
        if (toolCallId === lastProcessedToolCallId.current) return;

        const result = part.toolInvocation.result as Record<string, unknown>;
        if (result.success && typeof result.fullText === "string") {
          const chatAppeal: AppealDraft = {
            fullText: result.fullText as string,
            summary: (result.summary as string) ?? "",
            generatedAt: (result.generatedAt as string) ?? new Date().toISOString(),
          };
          setAppeal(chatAppeal);
          lastProcessedToolCallId.current = toolCallId;
        }
      }
    }
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Analyze Case ───────────────────────────────────────────────────────────
  const handleAnalyze = useCallback(async () => {
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const res = await fetch("/api/analyze", { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Analysis failed");
      }
      const data: AnalyzeResponse = await res.json();
      setAnalyzeResult(data);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  // ─── Generate Appeal via button (does NOT rerun analysis) ───────────────────
  const handleGenerateAppeal = useCallback(async () => {
    if (!analyzeResult) return;
    setGeneratingAppeal(true);
    setAppealError(null);
    try {
      const res = await fetch("/api/appeal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseData: analyzeResult.caseData,
          analysis: analyzeResult.analysis,
          policyMeta: {
            policyNumber: analyzeResult.policy.policyNumber,
            policyTitle: analyzeResult.policy.policyTitle,
            effectiveDate: analyzeResult.policy.effectiveDate,
          },
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Appeal generation failed");
      }
      const data: AppealDraft = await res.json();
      setAppeal(data);
    } catch (err) {
      setAppealError(err instanceof Error ? err.message : "Appeal generation failed");
    } finally {
      setGeneratingAppeal(false);
    }
  }, [analyzeResult]);

  const suggestedPrompts = analyzeResult
    ? [
        "Why does Criterion C pass?",
        "Show evidence for developmental delay",
        "What are the strongest rebuttal points?",
        "Is any documentation missing?",
        "Generate an appeal letter",
      ]
    : [
        "What can you help me with?",
        "What documents are in the case packet?",
      ];

  return (
    <div className="flex h-screen flex-col">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        analyzed={!!analyzeResult}
        onViewSummary={() => setSummaryOpen(true)}
      />
      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <Sidebar
            analyzeResult={analyzeResult}
            analyzing={analyzing}
            analyzeError={analyzeError}
            onAnalyze={handleAnalyze}
            appeal={appeal}
            generatingAppeal={generatingAppeal}
            appealError={appealError}
            onGenerateAppeal={handleGenerateAppeal}
          />
        )}
        <main className="flex flex-1 flex-col overflow-hidden">
          <ChatMessages messages={messages} isLoading={isLoading} />
          <ChatInput
            input={input}
            isLoading={isLoading}
            suggestedPrompts={messages.length === 0 ? suggestedPrompts : undefined}
            onInputChange={handleInputChange}
            onSubmit={handleSubmit}
            onStop={stop}
          />
        </main>
      </div>

      {/* Analysis Summary modal */}
      {analyzeResult && (
        <AnalysisSummary
          open={summaryOpen}
          onClose={() => setSummaryOpen(false)}
          policy={analyzeResult.policy}
          caseData={analyzeResult.caseData}
          analysis={analyzeResult.analysis}
          appeal={appeal}
        />
      )}
    </div>
  );
}
