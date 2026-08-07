"use client";

import { X, Copy, Download } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

interface LetterPreviewProps {
  open: boolean;
  onClose: () => void;
  fullText: string;
  authorizationNumber: string;
}

/**
 * Full-page letter preview modal.
 * Renders the appeal letter in a clean, professional document view
 * with comfortable margins and readable typography.
 * No LLM calls — purely presentational over existing AppealDraft.fullText.
 */
export function LetterPreview({ open, onClose, fullText, authorizationNumber }: LetterPreviewProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `appeal-${authorizationNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-900/40 backdrop-blur-[2px] py-8 px-4">
      {/* Document container */}
      <div className="relative w-full max-w-[850px] min-h-[900px] rounded-lg bg-white shadow-2xl">
        {/* Header bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-lg border-b border-gray-200 bg-white/95 px-6 py-3 backdrop-blur-sm">
          <div>
            <h2 className="text-sm font-semibold text-gray-800">Appeal Letter Preview</h2>
            <p className="text-[11px] text-gray-400">{authorizationNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <Copy size={12} />
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <Download size={12} />
              Download
            </button>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Letter content — A4-like proportions with comfortable margins */}
        <div className="px-12 py-10 sm:px-16 sm:py-12">
          <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-headings:font-semibold prose-h1:text-lg prose-h2:text-base prose-p:text-gray-700 prose-p:leading-7 prose-strong:text-gray-800 prose-li:text-gray-700 prose-li:leading-7 prose-blockquote:border-l-gray-300 prose-blockquote:text-gray-600">
            <ReactMarkdown>{fullText}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
