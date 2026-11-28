"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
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
import { Label } from "@/components/ui/label";

interface HostingResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HostingResetPasswordDialog({
  open,
  onOpenChange,
}: HostingResetPasswordDialogProps) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    if (password !== confirmation) {
      setError("Konfirmasi password belum sama.");
      return;
    }

    onOpenChange(false);
    setPassword("");
    setConfirmation("");
    setError("");
    toast.success("Password panel berhasil diperbarui.");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <KeyRound className="h-4 w-4 text-red-600" />
            Reset Password Panel
          </DialogTitle>
          <DialogDescription>
            Buat password baru untuk mengakses panel hosting. Gunakan minimal 8 karakter.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="new-panel-password">Password Baru</Label>
            <Input
              id="new-panel-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Minimal 8 karakter"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-panel-password">Konfirmasi Password</Label>
            <Input
              id="confirm-panel-password"
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => {
                setConfirmation(event.target.value);
                setError("");
              }}
              placeholder="Ulangi password baru"
            />
          </div>
          {error && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <Btn type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Btn>
            <Btn type="submit">Simpan Password</Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
