"use client";

import {
  Archive,
  ArrowRight,
  CheckCircle2,
  FileCode2,
  FileText,
  Folder,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileEntry } from "@/types";
import { formatPermissionsSymbolic } from "./file-manager-utils";

interface FileManagerTableProps {
  items: FileEntry[];
  activeEntryId: string | null;
  checkedIds: string[];
  onSelectEntry: (entry: FileEntry) => void;
  onOpenFolder: (path: string) => void;
  onToggleCheck: (id: string) => void;
  onToggleCheckAll: () => void;
  onOpenPermissions: () => void;
}

function EntryIcon({ entry }: { entry: FileEntry }) {
  if (entry.kind === "folder") return <Folder className="h-4 w-4 shrink-0 text-amber-500" />;
  if (entry.kind === "php") return <FileCode2 className="h-4 w-4 shrink-0 text-blue-600" />;
  if (entry.kind === "config") {
    return entry.name === "config.php" ? (
      <Lock className="h-4 w-4 shrink-0 text-amber-600" />
    ) : (
      <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-500" />
    );
  }
  if (entry.kind === "archive") return <Archive className="h-4 w-4 shrink-0 text-amber-600" />;
  return <FileText className="h-4 w-4 shrink-0 text-slate-400" />;
}

export function FileManagerTable({
  items,
  activeEntryId,
  checkedIds,
  onSelectEntry,
  onOpenFolder,
  onToggleCheck,
  onToggleCheckAll,
  onOpenPermissions,
}: FileManagerTableProps) {
  const allChecked = items.length > 0 && items.every((item) => checkedIds.includes(item.id));
  const activeEntry = items.find((item) => item.id === activeEntryId) ?? items[0] ?? null;

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="grid h-9 grid-cols-12 items-center border-b border-slate-100 bg-slate-50 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase select-none">
        <div className="col-span-1 flex items-center justify-center">
          <input
            type="checkbox"
            checked={allChecked}
            onChange={onToggleCheckAll}
            aria-label="Pilih semua item"
            className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-blue-600"
          />
        </div>
        <div className="col-span-5">Nama</div>
        <div className="col-span-2">Ukuran</div>
        <div className="col-span-2">Diubah</div>
        <div className="col-span-2 pr-1 text-right">Izin</div>
      </div>

      {/* Rows */}
      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
        {items.map((entry) => {
          const isSelected = entry.id === activeEntryId;
          const isChecked = checkedIds.includes(entry.id);

          return (
            <div
              key={entry.id}
              onClick={() => onSelectEntry(entry)}
              onDoubleClick={() => {
                if (entry.isDir) onOpenFolder(entry.path);
              }}
              className={cn(
                "grid h-10 cursor-pointer grid-cols-12 items-center px-3 text-xs transition",
                isSelected ? "bg-blue-50/80 text-slate-900" : "text-slate-700 hover:bg-slate-50",
              )}
            >
              <div
                className="col-span-1 flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleCheck(entry.id)}
                  aria-label={`Pilih ${entry.name}`}
                  className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-blue-600"
                />
              </div>

              <div className="col-span-5 flex items-center gap-2 truncate pr-2">
                <EntryIcon entry={entry} />
                <span
                  className={cn(
                    "truncate",
                    isSelected ? "font-semibold text-blue-700" : "font-medium text-slate-800",
                  )}
                >
                  {entry.name}
                </span>
              </div>

              <div className="col-span-2 font-mono text-slate-500">{entry.size}</div>
              <div className="col-span-2 whitespace-nowrap text-slate-500">{entry.modifiedAt}</div>
              <div
                className={cn(
                  "col-span-2 pr-1 text-right font-mono",
                  isSelected ? "font-semibold text-blue-700" : "text-slate-500",
                )}
              >
                {entry.permissions}
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="flex h-40 items-center justify-center text-xs text-slate-400">
            Folder ini kosong atau tidak ada file yang sesuai filter.
          </div>
        )}
      </div>

      {/* Quick Permissions Footer */}
      <div className="mt-auto flex h-9 items-center justify-between border-t border-slate-100 bg-slate-50 px-3.5 text-xs text-slate-500 select-none">
        {activeEntry ? (
          <>
            <div className="flex min-w-0 items-center gap-1.5 truncate">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="font-medium text-slate-700">Dipilih:</span>
              <span className="truncate font-mono font-semibold text-slate-900">
                {activeEntry.name}
              </span>
              <span className="hidden text-slate-500 sm:inline">
                — Mode: {activeEntry.permissions} (
                {formatPermissionsSymbolic(activeEntry.permissions)})
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPermissions}
              className="flex shrink-0 items-center gap-1 font-medium text-blue-600 transition hover:text-blue-700 hover:underline"
            >
              <span>Ubah Izin</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <span>Tidak ada item terpilih</span>
        )}
      </div>
    </div>
  );
}
