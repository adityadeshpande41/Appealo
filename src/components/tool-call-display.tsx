"use client";

import { useState } from "react";
import {
  FileText,
  Search,
  CheckCircle2,
  Loader2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

interface ToolInvocation {
  toolName: string;
  args: Record<string, unknown>;
  state: string;
  result?: unknown;
}

interface ToolCallDisplayProps {
  toolInvocation: ToolInvocation;
}

const TOOL_META: Record<
  string,
  { icon: typeof FileText; label: string; color: string; completedLabel?: string }
> = {
  readDocument: {
    icon: FileText,
    label: "Reading document",
    completedLabel: "Document read",
    color: "text-indigo-600 bg-indigo-50",
  },
  getDocumentSection: {
    icon: Search,
    label: "Looking up document section",
    completedLabel: "Section retrieved",
    color: "text-teal-600 bg-teal-50",
  },
  generateAppealLetter: {
    icon: FileText,
    label: "Generating appeal letter",
    completedLabel: "Appeal letter generated",
    color: "text-green-600 bg-green-50",
  },
};

/**
 * Renders a compact, clean tool-call indicator in the chat.
 * For generateAppealLetter: shows a friendly summary instead of raw JSON.
 * For document tools: shows a brief expandable view.
 */
export function ToolCallDisplay({ toolInvocation }: ToolCallDisplayProps) {
  const [expanded, setExpanded] = useState(false);
  const meta = TOOL_META[toolInvocation.toolName] ?? {
    icon: FileText,
    label: toolInvocation.toolName,
    color: "text-gray-600 bg-gray-50",
  };
  const Icon = meta.icon;
  const isComplete = toolInvocation.state === "result";

  // For generateAppealLetter, show a clean summary instead of raw JSON
  if (toolInvocation.toolName === "generateAppealLetter" && isComplete && toolInvocation.result) {
    const result = toolInvocation.result as Record<string, unknown>;
    const success = result.success === true;
    return (
      <div className="my-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="text-green-600" />
          <span className="text-xs font-medium text-green-800">
            {success ? "Appeal letter generated" : "Appeal generation failed"}
          </span>
        </div>
        {success && result.summary ? (
          <p className="mt-1.5 text-xs text-green-700">
            {String(result.summary)}
          </p>
        ) : null}
        {success ? (
          <p className="mt-1 text-[10px] text-green-600">
            Available in the Appeal Letter section of the sidebar →
          </p>
        ) : null}
        {!success && result.error ? (
          <p className="mt-1.5 text-xs text-red-600">{String(result.error)}</p>
        ) : null}
      </div>
    );
  }

  // For getDocumentSection, show a clean expandable result
  if (toolInvocation.toolName === "getDocumentSection" && isComplete && toolInvocation.result) {
    const result = toolInvocation.result as Record<string, unknown>;
    const found = result.found === true;
    const section = result.section as string | undefined;

    return (
      <div className="my-2 rounded-lg border border-gray-200 bg-gray-50">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs"
        >
          <span className={`flex size-5 items-center justify-center rounded ${meta.color}`}>
            <Icon size={12} />
          </span>
          <span className="flex-1 font-medium text-gray-700">
            {found ? `Retrieved: ${section}` : `Section not found: ${section}`}
          </span>
          {found ? (
            <CheckCircle2 size={14} className="text-green-500" />
          ) : (
            <CheckCircle2 size={14} className="text-amber-500" />
          )}
          {expanded ? (
            <ChevronDown size={14} className="text-gray-400" />
          ) : (
            <ChevronRight size={14} className="text-gray-400" />
          )}
        </button>
        {expanded && found && result.content ? (
          <div className="border-t border-gray-200 px-3 py-2">
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] leading-relaxed text-gray-600">
              {typeof result.content === "string"
                ? result.content.slice(0, 1000) + (String(result.content).length > 1000 ? "\n..." : "")
                : JSON.stringify(result.content, null, 2).slice(0, 1000)}
            </pre>
          </div>
        ) : null}
      </div>
    );
  }

  // Default: generic tool display (readDocument, etc.)
  return (
    <div className="my-2 rounded-lg border border-gray-200 bg-gray-50">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs"
      >
        <span className={`flex size-5 items-center justify-center rounded ${meta.color}`}>
          <Icon size={12} />
        </span>
        <span className="flex-1 font-medium text-gray-700">
          {isComplete ? (meta.completedLabel ?? meta.label) : meta.label}
        </span>
        {isComplete ? (
          <CheckCircle2 size={14} className="text-green-500" />
        ) : (
          <Loader2 size={14} className="animate-spin text-gray-400" />
        )}
        {isComplete &&
          (expanded ? (
            <ChevronDown size={14} className="text-gray-400" />
          ) : (
            <ChevronRight size={14} className="text-gray-400" />
          ))}
      </button>
      {expanded && isComplete && toolInvocation.result != null && (
        <div className="border-t border-gray-200 px-3 py-2">
          <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] leading-relaxed text-gray-600">
            {typeof toolInvocation.result === "string"
              ? toolInvocation.result.slice(0, 500)
              : JSON.stringify(toolInvocation.result, null, 2).slice(0, 500)}
          </pre>
        </div>
      )}
    </div>
  );
}
