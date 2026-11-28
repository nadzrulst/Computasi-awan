"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Download,
  FilePlus2,
  FolderArchive,
  FolderOpen,
  FolderPlus,
  KeyRound,
  PackageOpen,
  Search,
  ShieldCheck,
  Server,
  Trash2,
  Upload,
} from "lucide-react";
import { Btn, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { FileEntry } from "@/types";
import { FileManagerDialogs, type FileManagerDialogMode } from "./file-manager-dialogs";
import { FileManagerEditor } from "./file-manager-editor";
import { FileManagerTable } from "./file-manager-table";
import { FileManagerTree } from "./file-manager-tree";
import {
  DEFAULT_CURRENT_PATH,
  HOME_ROOT_PATH,
  INITIAL_FILE_ENTRIES,
  inferFileBadge,
  inferFileKind,
} from "./file-manager-utils";

export function FileManagerContent() {
  const [entries, setEntries] = useState<FileEntry[]>(INITIAL_FILE_ENTRIES);
  const [currentPath, setCurrentPath] = useState<string>(DEFAULT_CURRENT_PATH);
  const [activeEntryId, setActiveEntryId] = useState<string | null>("file-index-php");
  const [checkedIds, setCheckedIds] = useState<string[]>(["file-index-php"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [draftContent, setDraftContent] = useState<string>(
    INITIAL_FILE_ENTRIES.find((item) => item.id === "file-index-php")?.content ?? "",
  );
  const [dialogMode, setDialogMode] = useState<FileManagerDialogMode>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const currentItems = entries.filter((item) => {
    if (item.parentPath !== currentPath) return false;
    if (!searchQuery.trim()) return true;
    return item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
  });

  const activeEntry = entries.find((item) => item.id === activeEntryId) ?? currentItems[0] ?? null;
  const isDirty = Boolean(
    activeEntry && !activeEntry.isDir && (activeEntry.content ?? "") !== draftContent,
  );

  function selectPath(path: string) {
    setCurrentPath(path);
    setSearchQuery("");
    const firstFile = entries.find((item) => item.parentPath === path && !item.isDir);
    const firstItem = firstFile ?? entries.find((item) => item.parentPath === path) ?? null;
    setActiveEntryId(firstItem?.id ?? null);
    setCheckedIds(firstItem ? [firstItem.id] : []);
    setDraftContent(firstItem?.content ?? "");
  }

  function handleSelectEntry(entry: FileEntry) {
    setActiveEntryId(entry.id);
    setDraftContent(entry.content ?? "");
  }

  function handleToggleCheck(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleToggleCheckAll() {
    const allChecked =
      currentItems.length > 0 && currentItems.every((item) => checkedIds.includes(item.id));
    setCheckedIds(allChecked ? [] : currentItems.map((item) => item.id));
  }

  function handleSaveEditor() {
    if (!activeEntry || activeEntry.isDir) return;
    const byteCount = new TextEncoder().encode(draftContent).length;
    const formattedSize =
      byteCount >= 1024
        ? `${(byteCount / 1024).toFixed(1).replace(".", ",")} KB`
        : `${byteCount} B`;

    setEntries((prev) =>
      prev.map((item) =>
        item.id === activeEntry.id
          ? { ...item, content: draftContent, size: formattedSize, modifiedAt: "Baru saja" }
          : item,
      ),
    );
    setToastMsg(`Perubahan pada ${activeEntry.name} berhasil disimpan.`);
  }

  function handleCreateEntry(name: string, isDir: boolean) {
    const cleanName = name.replaceAll("/", "");
    const nextPath = `${currentPath}/${cleanName}`;
    if (entries.some((item) => item.path === nextPath)) {
      setToastMsg(`Item "${cleanName}" sudah ada di direktori ini.`);
      return;
    }

    const newEntry: FileEntry = {
      id: `${isDir ? "dir" : "file"}-${Date.now()}`,
      name: cleanName,
      path: nextPath,
      parentPath: currentPath,
      kind: inferFileKind(cleanName, isDir),
      isDir,
      size: isDir ? "—" : "0 B",
      modifiedAt: "Baru saja",
      permissions: isDir ? "0755" : "0644",
      badge: isDir ? undefined : inferFileBadge(cleanName),
      content: isDir ? undefined : "",
    };

    setEntries((prev) => [newEntry, ...prev]);
    setActiveEntryId(newEntry.id);
    setCheckedIds([newEntry.id]);
    setDraftContent(newEntry.content ?? "");
    setDialogMode(null);
    setToastMsg(`${isDir ? "Folder" : "File"} "${cleanName}" berhasil dibuat.`);
  }

  function handleRenameEntry(entry: FileEntry, newName: string) {
    const cleanName = newName.replaceAll("/", "");
    const nextPath = `${entry.parentPath}/${cleanName}`;
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id === entry.id) {
          return {
            ...item,
            name: cleanName,
            path: nextPath,
            kind: inferFileKind(cleanName, item.isDir),
            badge: item.isDir ? undefined : inferFileBadge(cleanName),
            modifiedAt: "Baru saja",
          };
        }
        if (item.parentPath.startsWith(entry.path)) {
          return {
            ...item,
            path: item.path.replace(entry.path, nextPath),
            parentPath: item.parentPath.replace(entry.path, nextPath),
          };
        }
        return item;
      }),
    );
    setDialogMode(null);
    setToastMsg(`Nama berhasil diubah menjadi "${cleanName}".`);
  }

  function handleUpdatePermissions(entry: FileEntry, octal: string) {
    setEntries((prev) =>
      prev.map((item) => (item.id === entry.id ? { ...item, permissions: octal } : item)),
    );
    setDialogMode(null);
    setToastMsg(`Izin akses ${entry.name} diperbarui ke ${octal}.`);
  }

  function handleDeleteEntries(targets: FileEntry[]) {
    const targetPaths = targets.map((t) => t.path);
    const targetIds = new Set(targets.map((t) => t.id));
    setEntries((prev) =>
      prev.filter(
        (item) =>
          !targetIds.has(item.id) &&
          !targetPaths.some((p) => item.parentPath === p || item.parentPath.startsWith(`${p}/`)),
      ),
    );
    setCheckedIds([]);
    setActiveEntryId(null);
    setDraftContent("");
    setDialogMode(null);
    setToastMsg(`${targets.length} item berhasil dihapus.`);
  }

  const selectedForAction =
    checkedIds.length > 0
      ? entries.filter((item) => checkedIds.includes(item.id) && item.parentPath === currentPath)
      : activeEntry
        ? [activeEntry]
        : [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <PageHeader
        title="File Manager"
        desc="Kelola direktori, izin file, unggah aset, dan sunting kode langsung dari browser."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Btn variant="outline" onClick={() => setDialogMode({ type: "create-folder" })}>
              <FolderPlus className="h-4 w-4" />+ Folder
            </Btn>
            <Btn variant="outline" onClick={() => setDialogMode({ type: "create-file" })}>
              <FilePlus2 className="h-4 w-4" />+ File
            </Btn>
            <Btn
              variant="outline"
              onClick={() =>
                setToastMsg(
                  activeEntry
                    ? `Mempersiapkan unduhan untuk ${activeEntry.name}...`
                    : "Pilih file terlebih dahulu untuk diunduh.",
                )
              }
            >
              <Download className="h-4 w-4" />
              Unduh
            </Btn>
            <Btn
              onClick={() => setToastMsg(`Jendela unggah file ke ${currentPath} siap digunakan.`)}
            >
              <Upload className="h-4 w-4" />
              Upload
            </Btn>
          </div>
        }
      />

      {/* Current Path Pill + Parent Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
          <FolderOpen className="h-4 w-4 text-amber-500" />
          <span className="font-mono text-xs font-medium text-slate-700">{currentPath}</span>
        </div>

        {currentPath !== HOME_ROOT_PATH && (
          <button
            type="button"
            onClick={() => {
              const parent = currentPath.slice(0, currentPath.lastIndexOf("/")) || HOME_ROOT_PATH;
              selectPath(parent);
            }}
            className="text-xs font-medium text-blue-600 transition hover:text-blue-700 hover:underline"
          >
            ← Kembali ke folder induk
          </button>
        )}
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
        <div className="flex flex-wrap items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => {
              if (!activeEntry || activeEntry.isDir) {
                setToastMsg("Pilih file teks terlebih dahulu untuk mengedit kode.");
                return;
              }
              setToastMsg(`Mode edit kode aktif untuk ${activeEntry.name}.`);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Edit Kode</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!activeEntry) return;
              setDialogMode({ type: "chmod", entry: activeEntry });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Izin (chmod)</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setToastMsg(
                selectedForAction.length > 0
                  ? `Mengompres ${selectedForAction.length} item ke arsip .zip...`
                  : "Pilih item untuk dikompres.",
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <FolderArchive className="h-3.5 w-3.5" />
            <span>Kompres (.zip)</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setToastMsg(
                activeEntry?.kind === "archive"
                  ? `Mengekstrak ${activeEntry.name} ke ${currentPath}...`
                  : "Pilih file arsip (.zip) untuk diekstrak.",
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <PackageOpen className="h-3.5 w-3.5" />
            <span>Ekstrak</span>
          </button>

          <div className="mx-1 h-4 w-px bg-slate-200" />

          <button
            type="button"
            onClick={() =>
              setToastMsg(
                activeEntry ? `${activeEntry.name} disalin ke papan klip.` : "Pilih item dahulu.",
              )
            }
            className="rounded-lg px-2 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Salin
          </button>

          <button
            type="button"
            onClick={() =>
              setToastMsg(
                activeEntry
                  ? `Pilih direktori tujuan untuk memindahkan ${activeEntry.name}.`
                  : "Pilih item dahulu.",
              )
            }
            className="rounded-lg px-2 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Pindah
          </button>

          <button
            type="button"
            onClick={() => {
              if (!activeEntry) return;
              setDialogMode({ type: "rename", entry: activeEntry });
            }}
            className="rounded-lg px-2 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Ubah Nama
          </button>

          <button
            type="button"
            onClick={() => {
              if (selectedForAction.length === 0) {
                setToastMsg("Pilih minimal 1 item untuk dihapus.");
                return;
              }
              setDialogMode({ type: "delete", entries: selectedForAction });
            }}
            className="ml-0.5 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-red-600 transition hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Hapus</span>
          </button>
        </div>

        {/* Filter Input */}
        <div className="relative w-full sm:w-52">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter file..."
            className={cn(
              "h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pr-2.5 pl-8 text-xs text-slate-800 placeholder:text-slate-400",
              "transition focus:border-blue-500 focus:bg-white focus:outline-none",
            )}
          />
        </div>
      </div>

      {/* 3-Pane Workspace */}
      <div className="flex flex-col gap-4 lg:h-[460px] lg:flex-row">
        <FileManagerTree
          entries={entries}
          currentPath={currentPath}
          onSelectPath={selectPath}
          onRefresh={() => setToastMsg("Struktur direktori dimuat ulang.")}
        />

        <FileManagerTable
          items={currentItems}
          activeEntryId={activeEntry?.id ?? null}
          checkedIds={checkedIds}
          onSelectEntry={handleSelectEntry}
          onOpenFolder={selectPath}
          onToggleCheck={handleToggleCheck}
          onToggleCheckAll={handleToggleCheckAll}
          onOpenPermissions={() => {
            if (activeEntry) setDialogMode({ type: "chmod", entry: activeEntry });
          }}
        />

        <FileManagerEditor
          entry={activeEntry}
          draftContent={draftContent}
          isDirty={isDirty}
          onChangeDraft={setDraftContent}
          onSave={handleSaveEditor}
        />
      </div>

      {/* Telemetry & Status Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-slate-800">Gateway FTP: Aktif</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-slate-400" />
            <span>IP Server: 198.51.100.42</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>SSL Terverifikasi (Let&apos;s Encrypt Wildcard)</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-slate-700">Sesi:</span>
          <span className="font-mono text-slate-500">ID: 884-cc-live</span>
        </div>
      </div>

      {/* Modals */}
      <FileManagerDialogs
        mode={dialogMode}
        currentPath={currentPath}
        onClose={() => setDialogMode(null)}
        onCreateEntry={handleCreateEntry}
        onRenameEntry={handleRenameEntry}
        onUpdatePermissions={handleUpdatePermissions}
        onDeleteEntries={handleDeleteEntries}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2.5 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
