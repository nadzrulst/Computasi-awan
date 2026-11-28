"use client";

import { Archive, Folder, Save } from "lucide-react";
import type { FileEntry } from "@/types";

interface FileManagerEditorProps {
  entry: FileEntry | null;
  draftContent: string;
  isDirty: boolean;
  onChangeDraft: (next: string) => void;
  onSave: () => void;
}

export function FileManagerEditor({
  entry,
  draftContent,
  isDirty,
  onChangeDraft,
  onSave,
}: FileManagerEditorProps) {
  const lines = draftContent.split("\n");
  const isTextEditable = entry && !entry.isDir && entry.kind !== "archive";

  return (
    <div className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:w-80">
      {/* Editor Header */}
      <div className="flex h-10 items-center justify-between border-b border-slate-100 bg-slate-50 px-3 select-none">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-xs font-semibold text-slate-800">
            {entry ? entry.name : "Pratinjau Kode"}
          </span>
          {entry?.badge && (
            <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-700">
              {entry.badge}
            </span>
          )}
          {isDirty && (
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
              Diubah
            </span>
          )}
        </div>

        {isTextEditable && (
          <button
            type="button"
            onClick={onSave}
            className="inline-flex h-6 items-center gap-1 rounded bg-blue-600 px-2.5 text-[11px] font-semibold text-white transition hover:bg-blue-700"
          >
            <Save className="h-3 w-3" />
            <span>Simpan</span>
          </button>
        )}
      </div>

      {/* Editor Body */}
      {isTextEditable ? (
        <div className="flex flex-1 overflow-hidden bg-slate-900 font-mono text-xs leading-6 text-slate-100">
          <div className="w-9 shrink-0 border-r border-slate-800 bg-slate-950/60 py-3 pr-2 text-right text-slate-500 select-none">
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          <textarea
            value={draftContent}
            onChange={(e) => onChangeDraft(e.target.value)}
            spellCheck={false}
            aria-label={`Editor kode ${entry.name}`}
            className="h-full min-h-[260px] w-full flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-6 text-slate-100 focus:outline-none"
          />
        </div>
      ) : (
        <div className="flex min-h-[260px] flex-1 flex-col items-center justify-center bg-slate-50 p-6 text-center">
          {entry?.isDir ? (
            <>
              <Folder className="h-9 w-9 text-amber-400" />
              <p className="mt-2 text-xs font-semibold text-slate-700">{entry.name}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Klik dua kali folder pada tabel untuk membuka isinya.
              </p>
            </>
          ) : entry?.kind === "archive" ? (
            <>
              <Archive className="h-9 w-9 text-amber-500" />
              <p className="mt-2 text-xs font-semibold text-slate-700">{entry.name}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                File arsip ({entry.size}). Gunakan tombol Ekstrak untuk membongkar isi arsip.
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-400">
              Pilih file teks untuk melihat dan mengedit kode.
            </p>
          )}
        </div>
      )}

      {/* Editor Footer */}
      <div className="flex h-7 items-center justify-between border-t border-slate-100 bg-slate-50 px-3 text-[11px] text-slate-500 select-none">
        <div className="flex items-center gap-2">
          <span>UTF-8</span>
          <span>·</span>
          <span>LF</span>
        </div>
        <span className="font-mono">{isTextEditable ? `${lines.length} baris` : "Siap"}</span>
      </div>
    </div>
  );
}
