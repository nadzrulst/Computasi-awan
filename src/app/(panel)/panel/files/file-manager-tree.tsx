"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Folder, FolderOpen, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileEntry } from "@/types";
import { HOME_ROOT_PATH } from "./file-manager-utils";

interface FileManagerTreeProps {
  entries: FileEntry[];
  currentPath: string;
  onSelectPath: (path: string) => void;
  onRefresh: () => void;
}

export function FileManagerTree({
  entries,
  currentPath,
  onSelectPath,
  onRefresh,
}: FileManagerTreeProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    [HOME_ROOT_PATH]: true,
    [`${HOME_ROOT_PATH}/public_html`]: true,
  });

  function toggleExpand(path: string) {
    setExpanded((prev) => ({ ...prev, [path]: !prev[path] }));
  }

  function renderSubDirs(parentPath: string, depth: number) {
    const folders = entries.filter((item) => item.isDir && item.parentPath === parentPath);
    if (folders.length === 0) return null;

    return (
      <div className={cn("flex flex-col gap-0.5", depth > 0 && "pl-4")}>
        {folders.map((folder) => {
          const hasChildren = entries.some((c) => c.isDir && c.parentPath === folder.path);
          const isOpen = Boolean(expanded[folder.path]);
          const isActive = currentPath === folder.path;

          return (
            <div key={folder.id}>
              <div
                onClick={() => {
                  onSelectPath(folder.path);
                  if (hasChildren && !isOpen) {
                    toggleExpand(folder.path);
                  }
                }}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs transition",
                  isActive
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(folder.path);
                    }}
                    className="flex h-4 w-4 shrink-0 items-center justify-center text-slate-400 hover:text-slate-700"
                    aria-label={isOpen ? "Tutup folder" : "Buka folder"}
                  >
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                ) : (
                  <span className="w-4 shrink-0" />
                )}
                <Folder
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    isActive ? "text-blue-600" : "text-amber-500",
                  )}
                />
                <span className="truncate">{folder.name}</span>
              </div>
              {hasChildren && isOpen && renderSubDirs(folder.path, depth + 1)}
            </div>
          );
        })}
      </div>
    );
  }

  const rootOpen = Boolean(expanded[HOME_ROOT_PATH]);
  const isRootActive = currentPath === HOME_ROOT_PATH;

  return (
    <aside className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm lg:w-56">
      <div className="mb-2 flex items-center justify-between px-1 select-none">
        <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          Direktori
        </span>
        <button
          type="button"
          onClick={onRefresh}
          title="Muat ulang direktori"
          className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto pr-1 select-none">
        <div
          onClick={() => onSelectPath(HOME_ROOT_PATH)}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition",
            isRootActive
              ? "bg-blue-50 font-semibold text-blue-700"
              : "text-slate-700 hover:bg-slate-100",
          )}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleExpand(HOME_ROOT_PATH);
            }}
            className="flex h-4 w-4 shrink-0 items-center justify-center text-slate-400"
            aria-label={rootOpen ? "Tutup direktori utama" : "Buka direktori utama"}
          >
            {rootOpen ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
          <FolderOpen className="h-4 w-4 shrink-0 text-amber-500" />
          <span className="truncate">cn_369522</span>
        </div>

        {rootOpen && renderSubDirs(HOME_ROOT_PATH, 1)}
      </div>

      {/* Disk Quota Bar */}
      <div className="mt-3 border-t border-slate-100 pt-2.5">
        <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-slate-500">
          <span>Kuota Disk</span>
          <span className="font-mono text-slate-800">38%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-[38%] rounded-full bg-blue-600" />
        </div>
      </div>
    </aside>
  );
}
