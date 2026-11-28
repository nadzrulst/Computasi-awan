"use client";

import { useState } from "react";
import { Btn } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { FileEntry } from "@/types";
import { formatPermissionsSymbolic } from "./file-manager-utils";

export type FileManagerDialogMode =
  | { type: "create-folder" }
  | { type: "create-file" }
  | { type: "rename"; entry: FileEntry }
  | { type: "chmod"; entry: FileEntry }
  | { type: "delete"; entries: FileEntry[] }
  | null;

interface FileManagerDialogsProps {
  mode: FileManagerDialogMode;
  currentPath: string;
  onClose: () => void;
  onCreateEntry: (name: string, isDir: boolean) => void;
  onRenameEntry: (entry: FileEntry, newName: string) => void;
  onUpdatePermissions: (entry: FileEntry, octal: string) => void;
  onDeleteEntries: (entries: FileEntry[]) => void;
}

const PERMISSION_PRESETS = ["0755", "0644", "0600", "0750"] as const;

export function FileManagerDialogs({
  mode,
  currentPath,
  onClose,
  onCreateEntry,
  onRenameEntry,
  onUpdatePermissions,
  onDeleteEntries,
}: FileManagerDialogsProps) {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {mode?.type === "create-folder" && (
          <NamePromptForm
            key="create-folder"
            title="Buat Folder Baru"
            desc={`Folder akan dibuat di dalam ${currentPath}`}
            label="Nama Folder"
            placeholder="contoh: media"
            submitLabel="Buat Folder"
            onCancel={onClose}
            onSubmit={(val) => onCreateEntry(val, true)}
          />
        )}

        {mode?.type === "create-file" && (
          <NamePromptForm
            key="create-file"
            title="Buat File Baru"
            desc={`File baru akan dibuat di dalam ${currentPath}`}
            label="Nama File"
            placeholder="contoh: info.php"
            submitLabel="Buat File"
            onCancel={onClose}
            onSubmit={(val) => onCreateEntry(val, false)}
          />
        )}

        {mode?.type === "rename" && (
          <NamePromptForm
            key={`rename-${mode.entry.id}`}
            title="Ubah Nama Item"
            desc={`Masukkan nama baru untuk ${mode.entry.name}`}
            label="Nama Baru"
            initialValue={mode.entry.name}
            submitLabel="Simpan Nama"
            onCancel={onClose}
            onSubmit={(val) => onRenameEntry(mode.entry, val)}
          />
        )}

        {mode?.type === "chmod" && (
          <ChmodForm
            key={`chmod-${mode.entry.id}`}
            entry={mode.entry}
            onCancel={onClose}
            onSubmit={(octal) => onUpdatePermissions(mode.entry, octal)}
          />
        )}

        {mode?.type === "delete" && (
          <DeleteConfirmForm
            entries={mode.entries}
            onCancel={onClose}
            onConfirm={() => onDeleteEntries(mode.entries)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function NamePromptForm({
  title,
  desc,
  label,
  placeholder,
  initialValue = "",
  submitLabel,
  onCancel,
  onSubmit,
}: {
  title: string;
  desc: string;
  label: string;
  placeholder?: string;
  initialValue?: string;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{desc}</DialogDescription>
      </DialogHeader>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700">{label}</label>
        <Input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="h-9"
        />
      </div>
      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit" disabled={!value.trim()}>
          {submitLabel}
        </Btn>
      </DialogFooter>
    </form>
  );
}

function ChmodForm({
  entry,
  onCancel,
  onSubmit,
}: {
  entry: FileEntry;
  onCancel: () => void;
  onSubmit: (octal: string) => void;
}) {
  const [octal, setOctal] = useState(entry.permissions);
  const valid = /^0?[0-7]{3}$/.test(octal.trim());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const normalized = octal.trim().length === 3 ? `0${octal.trim()}` : octal.trim();
    onSubmit(normalized);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Ubah Izin (chmod)</DialogTitle>
        <DialogDescription>
          Atur mode akses numerik untuk{" "}
          <span className="font-mono font-semibold">{entry.name}</span>
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Nilai Oktal</label>
          <Input
            autoFocus
            value={octal}
            onChange={(e) => setOctal(e.target.value)}
            placeholder="0644"
            className="h-9 font-mono"
          />
          <p className="text-xs text-slate-500">
            Simbolik:{" "}
            <span className="font-mono font-semibold text-slate-700">
              {valid ? formatPermissionsSymbolic(octal) : "Format tidak valid (contoh: 0644)"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PERMISSION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setOctal(preset)}
              className={cn(
                "rounded-md border px-2.5 py-1 font-mono text-xs transition",
                octal === preset
                  ? "border-blue-500 bg-blue-50 font-semibold text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit" disabled={!valid}>
          Terapkan Izin
        </Btn>
      </DialogFooter>
    </form>
  );
}

function DeleteConfirmForm({
  entries,
  onCancel,
  onConfirm,
}: {
  entries: FileEntry[];
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>Hapus {entries.length} Item?</DialogTitle>
        <DialogDescription>
          Tindakan ini akan menghapus permanen item berikut dari direktori hosting Anda:
        </DialogDescription>
      </DialogHeader>

      <ul className="max-h-36 space-y-1 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700">
        {entries.map((e) => (
          <li key={e.id} className="truncate">
            • {e.name}
          </li>
        ))}
      </ul>

      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Hapus Permanen
        </button>
      </DialogFooter>
    </div>
  );
}
