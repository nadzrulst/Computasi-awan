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
import { Switch } from "@/components/ui/switch";
import type { PanelDomain } from "@/types";

export type DomainDialogMode = { type: "create" } | { type: "manage"; domain: PanelDomain } | null;

interface DomainDialogsProps {
  mode: DomainDialogMode;
  onClose: () => void;
  onCreate: (payload: {
    domain: string;
    documentRoot: string;
    redirectTo: string | null;
    forceHttps: boolean;
  }) => void;
  onUpdate: (
    id: string,
    payload: {
      documentRoot: string;
      redirectTo: string | null;
      forceHttps: boolean;
    },
  ) => void;
  onDelete: (id: string) => void;
}

export function DomainDialogs({ mode, onClose, onCreate, onUpdate, onDelete }: DomainDialogsProps) {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {mode?.type === "create" && <CreateDomainForm onCancel={onClose} onSubmit={onCreate} />}
        {mode?.type === "manage" && (
          <ManageDomainForm
            key={mode.domain.id}
            item={mode.domain}
            onCancel={onClose}
            onSave={(payload) => onUpdate(mode.domain.id, payload)}
            onDelete={() => onDelete(mode.domain.id)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateDomainForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (payload: {
    domain: string;
    documentRoot: string;
    redirectTo: string | null;
    forceHttps: boolean;
  }) => void;
}) {
  const [domain, setDomain] = useState("");
  const [documentRoot, setDocumentRoot] = useState("");
  const [redirectTo, setRedirectTo] = useState("");
  const [forceHttps, setForceHttps] = useState(true);

  const cleanDomain = domain.trim().toLowerCase();
  const effectiveRoot = documentRoot.trim() || (cleanDomain ? `/${cleanDomain}` : "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cleanDomain) return;
    onSubmit({
      domain: cleanDomain,
      documentRoot: effectiveRoot.startsWith("/") ? effectiveRoot : `/${effectiveRoot}`,
      redirectTo: redirectTo.trim() || null,
      forceHttps,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Tambah Domain Baru</DialogTitle>
        <DialogDescription>
          Daftarkan domain atau subdomain baru ke akun hosting Anda.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Nama Domain</label>
          <Input
            autoFocus
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="contoh: toko.mygram.my.id"
            className="h-9"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Document Root</label>
          <Input
            value={documentRoot}
            onChange={(e) => setDocumentRoot(e.target.value)}
            placeholder={cleanDomain ? `/${cleanDomain}` : "/domain-anda.com"}
            className="h-9 font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Pengalihan (Opsional)</label>
          <Input
            value={redirectTo}
            onChange={(e) => setRedirectTo(e.target.value)}
            placeholder="https://mygram.my.id"
            className="h-9"
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <div>
            <p className="text-xs font-semibold text-slate-800">Paksa HTTPS (301)</p>
            <p className="text-[11px] text-slate-500">
              Terbitkan sertifikat SSL Let&apos;s Encrypt otomatis
            </p>
          </div>
          <Switch checked={forceHttps} onCheckedChange={setForceHttps} />
        </div>
      </div>

      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit" disabled={!cleanDomain}>
          Simpan Domain
        </Btn>
      </DialogFooter>
    </form>
  );
}

function ManageDomainForm({
  item,
  onCancel,
  onSave,
  onDelete,
}: {
  item: PanelDomain;
  onCancel: () => void;
  onSave: (payload: {
    documentRoot: string;
    redirectTo: string | null;
    forceHttps: boolean;
  }) => void;
  onDelete: () => void;
}) {
  const [documentRoot, setDocumentRoot] = useState(item.documentRoot);
  const [redirectTo, setRedirectTo] = useState(item.redirectTo ?? "");
  const [forceHttps, setForceHttps] = useState(item.forceHttps);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanRoot = documentRoot.trim() || "/public_html";
    onSave({
      documentRoot: cleanRoot.startsWith("/") ? cleanRoot : `/${cleanRoot}`,
      redirectTo: redirectTo.trim() || null,
      forceHttps,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Kelola {item.domain}</DialogTitle>
        <DialogDescription>
          SSL Let&apos;s Encrypt (DNS-01) · Berlaku hingga {item.sslExpiry}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Document Root</label>
          <Input
            value={documentRoot}
            onChange={(e) => setDocumentRoot(e.target.value)}
            className="h-9 font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700">Dialihkan Ke (Redirect)</label>
          <Input
            value={redirectTo}
            onChange={(e) => setRedirectTo(e.target.value)}
            placeholder="Kosongkan jika tidak dialihkan"
            className="h-9"
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <div>
            <p className="text-xs font-semibold text-slate-800">Paksa HTTPS</p>
            <p className="text-[11px] text-slate-500">Alihkan semua trafik HTTP ke HTTPS</p>
          </div>
          <Switch checked={forceHttps} onCheckedChange={setForceHttps} />
        </div>
      </div>

      <DialogFooter className="sm:justify-between">
        {!item.isPrimary && !item.isSystemSubdomain ? (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Hapus Domain
          </button>
        ) : (
          <span />
        )}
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
