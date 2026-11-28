"use client";

import { useEffect, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/utils";
import type { AdminCustomer, AdminHostingPackageTier } from "@/types";
import { HOSTING_ORDER_PRICES } from "./hosting-order-utils";

export interface HostingOrderCreateValues {
  customerId?: number;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  domain: string;
  packageName: AdminHostingPackageTier;
  periodMonths: number;
  total: number;
  paymentProofNote: string;
  isPaid: boolean;
}

const PACKAGE_TIERS: AdminHostingPackageTier[] = ["Starter", "Bisnis", "Pro"];
const PERIOD_OPTIONS = [1, 3, 6, 12] as const;

export function HostingOrderCreateDialog({
  open,
  customers,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  customers: AdminCustomer[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: HostingOrderCreateValues) => void;
}) {
  const [selectedCustomerId, setSelectedCustomerId] = useState("new");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [domain, setDomain] = useState("");
  const [packageName, setPackageName] = useState<AdminHostingPackageTier>("Bisnis");
  const [periodMonths, setPeriodMonths] = useState(1);
  const [paymentProofNote, setPaymentProofNote] = useState("");
  const [isPaid, setIsPaid] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setSelectedCustomerId("new");
    setCustomerName("");
    setCustomerEmail("");
    setCustomerWhatsapp("");
    setDomain("");
    setPackageName("Bisnis");
    setPeriodMonths(1);
    setPaymentProofNote("");
    setIsPaid(true);
    setError("");
  }, [open]);

  function handleSelectCustomer(value: string) {
    setSelectedCustomerId(value);
    if (value === "new") {
      setCustomerName("");
      setCustomerEmail("");
      setCustomerWhatsapp("");
      return;
    }
    const found = customers.find((customer) => String(customer.id) === value);
    if (found) {
      setCustomerName(found.name);
      setCustomerEmail(found.email);
      setCustomerWhatsapp(found.phone);
    }
  }

  const total = HOSTING_ORDER_PRICES[packageName] * periodMonths;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "");

    if (!customerName.trim() || !customerWhatsapp.trim() || !cleanedDomain) {
      setError("Nama pelanggan, nomor WhatsApp, dan domain wajib diisi.");
      return;
    }

    onSave({
      customerId: selectedCustomerId === "new" ? undefined : Number(selectedCustomerId),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim() || `${cleanedDomain.split(".")[0]}@cloudnova.id`,
      customerWhatsapp: customerWhatsapp.trim(),
      domain: cleanedDomain,
      packageName,
      periodMonths,
      total,
      paymentProofNote: paymentProofNote.trim(),
      isPaid,
    });
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
          <DialogTitle className="text-lg font-bold text-slate-900">
            Catat Pesanan Hosting dari WhatsApp
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Input pesanan yang masuk lewat chat WA agar tercatat di antrean aktivasi server
            CloudNova.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4 px-6 py-5" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="wa-order-customer">Pilih Pelanggan</Label>
            <Select
              onValueChange={(value) => value && handleSelectCustomer(value)}
              value={selectedCustomerId}
            >
              <SelectTrigger id="wa-order-customer">
                <SelectValue placeholder="Pelanggan baru" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">+ Pelanggan Baru</SelectItem>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={String(customer.id)}>
                    {customer.name} ({customer.phone})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="wa-order-name">Nama Pelanggan</Label>
              <Input
                id="wa-order-name"
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Contoh: Nadzrul Tama"
                value={customerName}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wa-order-phone">Nomor WhatsApp</Label>
              <Input
                id="wa-order-phone"
                onChange={(event) => setCustomerWhatsapp(event.target.value)}
                placeholder="0812-3456-7890"
                type="tel"
                value={customerWhatsapp}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="wa-order-email">Email Kontak / Client Area</Label>
              <Input
                id="wa-order-email"
                onChange={(event) => setCustomerEmail(event.target.value)}
                placeholder="pelanggan@email.com"
                type="email"
                value={customerEmail}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wa-order-domain">Domain Utama</Label>
              <Input
                id="wa-order-domain"
                onChange={(event) => setDomain(event.target.value)}
                placeholder="contoh: rumahsenasib.my.id"
                value={domain}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="wa-order-package">Paket Shared Hosting</Label>
              <Select
                onValueChange={(value) => value && setPackageName(value as AdminHostingPackageTier)}
                value={packageName}
              >
                <SelectTrigger id="wa-order-package">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PACKAGE_TIERS.map((tier) => (
                    <SelectItem key={tier} value={tier}>
                      {tier} ({formatRupiah(HOSTING_ORDER_PRICES[tier])}/bln)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wa-order-period">Durasi Langganan</Label>
              <Select
                onValueChange={(value) => value && setPeriodMonths(Number(value))}
                value={String(periodMonths)}
              >
                <SelectTrigger id="wa-order-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIOD_OPTIONS.map((months) => (
                    <SelectItem key={months} value={String(months)}>
                      {months} bulan
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wa-order-proof">Catatan Bukti Transfer WA</Label>
            <Textarea
              id="wa-order-proof"
              onChange={(event) => setPaymentProofNote(event.target.value)}
              placeholder="Contoh: Transfer BCA Rp 35.000 an. Nadzrul — screenshot diterima via WA"
              rows={2}
              value={paymentProofNote}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
            <input
              checked={isPaid}
              className="mt-0.5 h-4 w-4 accent-blue-600"
              onChange={(event) => setIsPaid(event.target.checked)}
              type="checkbox"
            />
            <span>
              <span className="font-medium text-slate-800">
                Bukti transfer WA sudah diterima &amp; valid
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Jika dicentang, status langsung <b>Siap Provision</b>.
              </span>
            </span>
          </label>

          <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm">
            <span className="font-medium text-blue-800">Total Tagihan ({periodMonths} bulan)</span>
            <span className="text-base font-bold text-blue-900 tabular-nums">
              {formatRupiah(total)}
            </span>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 pt-4">
            <Btn onClick={() => onOpenChange(false)} variant="outline">
              Batal
            </Btn>
            <Btn type="submit">Simpan Pesanan WA</Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
