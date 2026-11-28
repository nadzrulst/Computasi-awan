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
import type { PanelSubdomain } from "@/types";

export type SubdomainDialogMode =
  | { type: "redirect"; subdomain: PanelSubdomain }
  | { type: "delete"; subdomain: PanelSubdomain }
  | null;

interface SubdomainDialogsProps {
  mode: SubdomainDialogMode;
  onClose: () => void;
  onSaveRedirect: (id: string, redirectTo: string | null) => void;
  onDelete: (id: string) => void;
}

export function SubdomainDialogs({
  mode,
  onClose,
  onSaveRedirect,
  onDelete,
}: SubdomainDialogsProps) {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {mode?.type === "redirect" && (
          <RedirectForm
            key={mode.subdomain.id}
            subdomain={mode.subdomain}
            onCancel={onClose}
            onSubmit={(url) => onSaveRedirect(mode.subdomain.id, url)}
          />
        )}

        {mode?.type === "delete" && (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle>Hapus Subdomain?</DialogTitle>
              <DialogDescription>
                Subdomain <span className="font-mono font-semibold">{mode.subdomain.fqdn}</span>{" "}
                beserta aturan routing DNS-nya akan dihapus dari server. Folder{" "}
                <span className="font-mono">{mode.subdomain.documentRoot}</span> tetap aman di File
                Manager.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Btn variant="outline" onClick={onClose}>
                Batal
              </Btn>
              <button
                type="button"
                onClick={() => onDelete(mode.subdomain.id)}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Hapus Subdomain
              </button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function RedirectForm({
  subdomain,
  onCancel,
  onSubmit,
}: {
  subdomain: PanelSubdomain;
  onCancel: () => void;
  onSubmit: (redirectTo: string | null) => void;
}) {
  const [url, setUrl] = useState(subdomain.redirectTo ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(url.trim() || null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Atur Pengalihan (Redirect)</DialogTitle>
        <DialogDescription>
          Alihkan permintaan untuk <span className="font-mono font-semibold">{subdomain.fqdn}</span>{" "}
          ke URL tujuan.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700">URL Tujuan Pengalihan</label>
        <Input
          autoFocus
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://mygram.my.id/app (kosongkan untuk nonaktifkan)"
          className="h-9"
        />
      </div>

      <DialogFooter>
        <Btn variant="outline" onClick={onCancel}>
          Batal
        </Btn>
        <Btn type="submit">Simpan Pengalihan</Btn>
      </DialogFooter>
    </form>
  );
}
