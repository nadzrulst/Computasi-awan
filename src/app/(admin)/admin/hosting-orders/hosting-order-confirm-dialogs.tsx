"use client";

import { useEffect, useState } from "react";
import { Btn } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/utils";
import type { AdminHostingOrder } from "@/types";
import { HOSTING_CANCEL_REASONS, type HostingCancelReason } from "./hosting-order-utils";

export function HostingOrderVerifyDialog({
  order,
  onClose,
  onConfirm,
}: {
  order?: AdminHostingOrder;
  onClose: () => void;
  onConfirm: (orderId: number, proofNote: string) => void;
}) {
  const [proofNote, setProofNote] = useState("");

  useEffect(() => {
    setProofNote(order?.paymentProofNote ?? "");
  }, [order]);

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {order && (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Verifikasi Bukti Transfer WA</DialogTitle>
            <DialogDescription>
              Konfirmasi transfer <b>{formatRupiah(order.total)}</b> dari{" "}
              <b>{order.customerName}</b> ({order.customerWhatsapp}) untuk domain{" "}
              <b>{order.domain}</b>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="verify-wa-note">Catatan Mutasi / Bukti Transfer</Label>
            <Textarea
              id="verify-wa-note"
              onChange={(event) => setProofNote(event.target.value)}
              placeholder="Contoh: Transfer BCA Rp 195.000 masuk mutasi — bukti WA dicek"
              rows={3}
              value={proofNote}
            />
          </div>

          <DialogFooter>
            <Btn onClick={onClose} variant="outline">
              Batal
            </Btn>
            <Btn onClick={() => onConfirm(order.id, proofNote.trim())}>
              Konfirmasi Lunas (Siap Provision)
            </Btn>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function HostingOrderCancelDialog({
  order,
  onClose,
  onConfirm,
}: {
  order?: AdminHostingOrder;
  onClose: () => void;
  onConfirm: (orderId: number, reasonLabel: string) => void;
}) {
  const [reason, setReason] = useState<HostingCancelReason>("no_wa_proof");

  useEffect(() => {
    setReason("no_wa_proof");
  }, [order?.id]);

  const reasonLabel =
    HOSTING_CANCEL_REASONS.find((item) => item.value === reason)?.label ??
    HOSTING_CANCEL_REASONS[0].label;

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {order && (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Batalkan Pesanan {order.orderCode}?</DialogTitle>
            <DialogDescription>
              Pesanan domain <b>{order.domain}</b> milik {order.customerName} akan ditandai sebagai
              dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="cancel-hosting-reason">Alasan pembatalan</Label>
            <Select
              onValueChange={(value) => value && setReason(value as HostingCancelReason)}
              value={reason}
            >
              <SelectTrigger id="cancel-hosting-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HOSTING_CANCEL_REASONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Btn onClick={onClose} variant="outline">
              Tutup
            </Btn>
            <Button onClick={() => onConfirm(order.id, reasonLabel)} variant="destructive">
              Ya, Batalkan Pesanan
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
