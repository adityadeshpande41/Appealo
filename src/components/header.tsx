"use client";

import { FileText, PanelLeftClose, PanelLeft, BarChart3 } from "lucide-react";

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  analyzed?: boolean;
  onViewSummary?: () => void;
}

export function Header({ sidebarOpen, onToggleSidebar, analyzed, onViewSummary }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
        </button>
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-brand-500 text-white">
            <FileText size={14} />
          </div>
          <span className="text-sm font-semibold text-gray-900">Appealo</span>
        </div>
        <span className="hidden text-xs text-gray-400 sm:block">
          Appeal Letter Assistant
        </span>
      </div>
      <div className="flex items-center gap-2">
        {/* View Analysis Summary — only shown after analysis is complete */}
        {analyzed && onViewSummary && (
          <button
            onClick={onViewSummary}
            className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-800"
          >
            <BarChart3 size={13} />
            View Summary
          </button>
        )}
        <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
          Denied
        </span>
        <span className="text-xs text-gray-500">AUTH-5540912</span>
      </div>
    </header>
  );
}
