"use client";

import { useState } from "react";
import { LifeBuoy } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";

export function DashboardTicketDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    toast.success(`Tiket "${subject.trim()}" terkirim ke tim support.`);
    setSubject("");
    setMessage("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <LifeBuoy className="h-5 w-5 text-blue-600" />
            Buka Tiket Bantuan
          </DialogTitle>
          <DialogDescription>
            Jelaskan kendala layanan Anda. Tim teknis kami merespons maksimal 15 menit untuk
            gangguan darurat.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="dashboard-ticket-subject"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Subjek Kendala
            </label>
            <Input
              id="dashboard-ticket-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Website mygram.my.id tidak bisa diakses"
              className="h-9"
            />
          </div>
          <div>
            <label
              htmlFor="dashboard-ticket-message"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Detail Pesan
            </label>
            <Textarea
              id="dashboard-ticket-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ceritakan kronologi atau pesan error yang muncul..."
            />
          </div>

          <DialogFooter>
            <Btn type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Btn>
            <Btn type="submit">Kirim Tiket</Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
