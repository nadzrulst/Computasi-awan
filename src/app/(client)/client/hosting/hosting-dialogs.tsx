"use client";

import { useState } from "react";
import { LifeBuoy } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";

interface HostingSupportDialogProps {
  supportOpen: boolean;
  onCloseSupport: () => void;
  onSubmitSupport: (subject: string, message: string) => void;
}

export function HostingSupportDialog({
  supportOpen,
  onCloseSupport,
  onSubmitSupport,
}: HostingSupportDialogProps) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function handleSupportSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    onSubmitSupport(subject.trim(), message.trim());
    setSubject("");
    setMessage("");
  }

  return (
    <Dialog open={supportOpen} onOpenChange={(open) => !open && onCloseSupport()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <LifeBuoy className="h-5 w-5 text-blue-600" />
            Kirim Tiket Bantuan
          </DialogTitle>
          <DialogDescription>
            Jelaskan kendala DNS, SSL, atau koneksi hosting Anda. Tim teknis kami siap membantu
            24/7.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSupportSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="ticket-subject"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Subjek Kendala
            </label>
            <Input
              id="ticket-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Propagasi DNS domain mygram.my.id"
              className="h-9"
            />
          </div>
          <div>
            <label
              htmlFor="ticket-message"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Detail Pesan
            </label>
            <Textarea
              id="ticket-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ceritakan kronologi atau pesan error yang muncul..."
            />
          </div>

          <DialogFooter>
            <Btn type="button" variant="outline" onClick={onCloseSupport}>
              Batal
            </Btn>
            <Btn type="submit">Kirim Tiket</Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
