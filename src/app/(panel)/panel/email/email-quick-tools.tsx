"use client";

import { ChevronRight, Forward, MessageSquareReply, ShieldCheck } from "lucide-react";

export type EmailSubToolKey = "forwarders" | "autoresponders" | "spam";

interface EmailQuickToolsProps {
  onSelectTool: (tool: EmailSubToolKey) => void;
}

export function EmailQuickTools({ onSelectTool }: EmailQuickToolsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {/* Forwarders */}
      <button
        type="button"
        onClick={() => onSelectTool("forwarders")}
        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-xs transition hover:border-blue-400"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-blue-50 group-hover:text-blue-600">
            <Forward className="h-4 w-4" />
          </div>
          <div className="truncate">
            <span className="text-sm font-medium text-slate-800 transition group-hover:text-blue-700">
              Forwarders
            </span>
            <span className="ml-1.5 text-xs text-slate-400">(2)</span>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-blue-600" />
      </button>

      {/* Autoresponders */}
      <button
        type="button"
        onClick={() => onSelectTool("autoresponders")}
        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-xs transition hover:border-blue-400"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-blue-50 group-hover:text-blue-600">
            <MessageSquareReply className="h-4 w-4" />
          </div>
          <div className="truncate">
            <span className="text-sm font-medium text-slate-800 transition group-hover:text-blue-700">
              Autoresponders
            </span>
            <span className="ml-1.5 text-xs text-slate-400">(0)</span>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-blue-600" />
      </button>

      {/* Spam Filters */}
      <button
        type="button"
        onClick={() => onSelectTool("spam")}
        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-xs transition hover:border-blue-400"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-blue-50 group-hover:text-blue-600">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2 truncate">
            <span className="text-sm font-medium text-slate-800 transition group-hover:text-blue-700">
              Filter Spam
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 ring-2 ring-emerald-100" />
              <span>Aktif</span>
            </span>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-blue-600" />
      </button>
    </div>
  );
}
