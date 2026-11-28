"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import type { PanelEmailAccount } from "@/types";
import { EMAIL_DOMAIN } from "./email-utils";

export type EmailDialogMode =
  { type: "create" } | { type: "manage"; account: PanelEmailAccount } | null;

interface EmailDialogsProps {
  mode: EmailDialogMode;
  onClose: () => void;
  onCreate: (payload: { prefix: string; roleLabel: string; quotaGb: number }) => void;
  onUpdate: (id: string, payload: { quotaGb: number; status: "active" | "suspended" }) => void;
  onDelete: (id: string) => void;
}

function randomPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  let out = "";
  for (let i = 0; i < 14; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export function EmailDialogs({ mode, onClose, onCreate, onUpdate, onDelete }: EmailDialogsProps) {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {mode?.type === "create" && <CreateEmailForm onCancel={onClose} onSubmit={onCreate} />}
        {mode?.type === "manage" && (
          <ManageEmailForm
            key={mode.account.id}
            account={mode.account}
            onCancel={onClose}
            onSave={(payload) => onUpdate(mode.account.id, payload)}
            onDelete={() => onDelete(mode.account.id)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateEmailForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (payload: { prefix: string; roleLabel: string; quotaGb: number }) => void;
}) {
  const [prefix, setPrefix] = useState("");
  const [roleLabel, setRoleLabel] = useState("");
  const [password, setPassword] = useState("");
  const [quotaGb, setQuotaGb] = useState("2");

  const cleanPrefix = prefix
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cleanPrefix || password.trim().length < 6) return;
    onSubmit({
      prefix: cleanPrefix,
      roleLabel: roleLabel.trim() || "Kotak Surat Standar",
      quotaGb: Math.max(1, Number.parseInt(quotaGb, 10) || 2),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Buat Akun Email Baru</DialogTitle>
        <DialogDescription>Tambahkan alamat email baru di domain {EMAIL_DOMAIN}.</DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Alamat Email</label>
          <div className="flex h-9 items-center overflow-hidden rounded-lg border border-slate-200 bg-white focus-within:border-blue-500">
            <input
              autoFocus
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="info"
              className="h-full w-full px-3 text-sm text-slate-800 focus:outline-none"
            />
            <span className="flex h-full items-center bg-slate-100 px-2.5 font-mono text-xs text-slate-500">
              @{EMAIL_DOMAIN}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Label / Peran (Opsional)</label>
          <Input
            value={roleLabel}
            onChange={(e) => setRoleLabel(e.target.value)}
            placeholder="contoh: Customer Service"
            className="h-9"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Kata Sandi</label>
          <div className="flex gap-2">
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="h-9 flex-1 font-mono text-xs"
            />
            <Btn variant="outline" onClick={() => setPassword(randomPassword())}>
              <KeyRound className="h-3.5 w-3.5" />
              Acak
            </Btn>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Kuota Penyimpanan (GB)</label>
          <Input
            type="number"
            min={1}
            max={50}
            value={quotaGb}
            onChange={(e) => setQuotaGb(e.target.value)}
            className="h-9 font-mono"
          />
        </div>
      </div>

      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit" disabled={!cleanPrefix || password.trim().length < 6}>
          Buat Email
        </Btn>
      </DialogFooter>
    </form>
  );
}

function ManageEmailForm({
  account,
  onCancel,
  onSave,
  onDelete,
}: {
  account: PanelEmailAccount;
  onCancel: () => void;
  onSave: (payload: { quotaGb: number; status: "active" | "suspended" }) => void;
  onDelete: () => void;
}) {
  const [quotaGb, setQuotaGb] = useState(String(account.quotaGb));
  const [isActive, setIsActive] = useState(account.status === "active");
  const [newPassword, setNewPassword] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      quotaGb: Math.max(1, Number.parseInt(quotaGb, 10) || account.quotaGb),
      status: isActive ? "active" : "suspended",
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Kelola {account.email}</DialogTitle>
        <DialogDescription>{account.roleLabel}</DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Kuota Penyimpanan (GB)</label>
          <Input
            type="number"
            min={1}
            max={50}
            value={quotaGb}
            onChange={(e) => setQuotaGb(e.target.value)}
            className="h-9 font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Ubah Kata Sandi (Opsional)</label>
          <div className="flex gap-2">
            <Input
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Kosongkan jika tidak diubah"
              className="h-9 flex-1 font-mono text-xs"
            />
            <Btn variant="outline" onClick={() => setNewPassword(randomPassword())}>
              Acak
            </Btn>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <div>
            <p className="text-xs font-semibold text-slate-800">Status Kotak Surat Aktif</p>
            <p className="text-[11px] text-slate-500">
              Nonaktifkan sementara untuk menangguhkan penerimaan email
            </p>
          </div>
          <Switch checked={isActive} onCheckedChange={setIsActive} />
        </div>
      </div>

      <DialogFooter className="sm:justify-between">
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
        >
          Hapus Akun
        </button>
        <div className="flex items-center gap-2">
          <Btn variant="outline" onClick={onCancel}>
            Tutup
          </Btn>
          <Btn type="submit">Simpan Perubahan</Btn>
        </div>
      </DialogFooter>
    </form>
  );
}
