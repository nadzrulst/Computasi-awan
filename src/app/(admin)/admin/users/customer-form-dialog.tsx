"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Info, Save, UserPlus } from "lucide-react";
import { Badge, Btn } from "@/components/ui";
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
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { AdminCustomer, AdminCustomerStatus } from "@/types";
import {
  CUSTOMER_CREATE_STATUS_OPTION_LABELS,
  CUSTOMER_STATUS_OPTION_LABELS,
  getCustomerCode,
  getCustomerServiceCount,
} from "./customer-utils";

export interface CustomerFormValues {
  name: string;
  email: string;
  phone: string;
  status: AdminCustomerStatus;
  notifyCustomer: boolean;
}

interface CustomerFormState {
  name: string;
  email: string;
  localPhone: string;
  status: AdminCustomerStatus;
  notifyCustomer: boolean;
}

function toLocalPhoneInput(phone: string) {
  const trimmed = phone.trim();
  if (trimmed.startsWith("+62")) return trimmed.slice(3).replace(/^0+/, "");
  if (trimmed.startsWith("62")) return trimmed.slice(2).replace(/^0+/, "");
  if (trimmed.startsWith("0")) return trimmed.slice(1);
  return trimmed;
}

function formatNormalizedPhone(localPhone: string) {
  const cleaned = localPhone.trim();
  if (!cleaned) return "";
  if (cleaned.startsWith("0") || cleaned.startsWith("+")) return cleaned;
  return `0${cleaned}`;
}

function getInitialCustomerState(customer?: AdminCustomer): CustomerFormState {
  if (!customer) {
    return {
      name: "",
      email: "",
      localPhone: "",
      status: "active",
      notifyCustomer: true,
    };
  }
  return {
    name: customer.name,
    email: customer.email,
    localPhone: toLocalPhoneInput(customer.phone),
    status: customer.status,
    notifyCustomer: true,
  };
}

function validateCustomerForm(
  values: CustomerFormState,
  existingEmails: string[],
  customer?: AdminCustomer,
): { isValid: boolean; error: string; parsed?: CustomerFormValues } {
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = formatNormalizedPhone(values.localPhone);

  if (!name || !email || !phone) {
    return { isValid: false, error: "Nama, email, dan nomor WhatsApp wajib diisi." };
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { isValid: false, error: "Format email belum benar." };
  }
  if (
    existingEmails.some(
      (existing) =>
        existing.toLowerCase() === email.toLowerCase() &&
        existing.toLowerCase() !== customer?.email.toLowerCase(),
    )
  ) {
    return { isValid: false, error: `Email ${email} sudah terdaftar.` };
  }

  return {
    isValid: true,
    error: "",
    parsed: {
      name,
      email,
      phone,
      status: values.status,
      notifyCustomer: values.notifyCustomer,
    },
  };
}

export function CustomerFormDialog({
  open,
  customer,
  existingEmails,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  customer?: AdminCustomer;
  existingEmails: string[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: CustomerFormValues) => void;
}) {
  const [values, setValues] = useState<CustomerFormState>(() => getInitialCustomerState(customer));
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (open) {
      setValues(getInitialCustomerState(customer));
      setErrorMessage("");
    }
  }, [open, customer]);

  function updateField<Key extends keyof CustomerFormState>(
    key: Key,
    value: CustomerFormState[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrorMessage("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCustomerForm(values, existingEmails, customer);
    if (!validation.isValid || !validation.parsed) {
      setErrorMessage(validation.error);
      return;
    }
    onSave(validation.parsed);
  }

  const validation = validateCustomerForm(values, existingEmails, customer);
  const serviceCount = customer ? getCustomerServiceCount(customer) : 0;
  const statusOptionLabels = customer
    ? CUSTOMER_STATUS_OPTION_LABELS
    : CUSTOMER_CREATE_STATUS_OPTION_LABELS;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="shrink-0 border-b border-slate-200 px-6 py-5 pr-14">
          <div className="flex flex-wrap items-center gap-2.5">
            <DialogTitle className="text-lg font-bold text-slate-900">
              {customer ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru"}
            </DialogTitle>
            {customer ? (
              <span className="rounded-md bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800 ring-1 ring-amber-600/20">
                {getCustomerCode(customer.id)}
              </span>
            ) : (
              <Badge status="Baru" />
            )}
          </div>
          <DialogDescription className="sr-only">
            Kelola nama lengkap, email, nomor WhatsApp, dan status akses akun pelanggan.
          </DialogDescription>
        </DialogHeader>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
              <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                {customer
                  ? "Perubahan email atau kontak akan langsung memperbarui kredensial komunikasi invoice, notifikasi WhatsApp, dan tiket bantuan pelanggan."
                  : "Data pelanggan baru akan otomatis dapat dikaitkan dengan pesanan VPS RDP atau akun Shared Hosting."}
              </p>
            </div>

            {errorMessage && (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                role="alert"
              >
                {errorMessage}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="customer-name">
                  {customer ? "Nama Lengkap Pelanggan" : "Nama Lengkap"}{" "}
                  <span className="text-red-600">*</span>
                </Label>
                <Input
                  autoFocus
                  id="customer-name"
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Contoh: Rina Wulandari"
                  value={values.name}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customer-email">
                  {customer ? "Alamat Email" : "Email Pelanggan"}{" "}
                  <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="customer-email"
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="rina@example.com"
                  type="email"
                  value={values.email}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customer-phone">
                  No. WhatsApp / Telepon <span className="text-red-600">*</span>
                </Label>
                <div className="border-input bg-background focus-within:border-ring focus-within:ring-ring/50 flex items-center overflow-hidden rounded-lg border focus-within:ring-3">
                  <span className="border-input border-r bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 select-none">
                    +62
                  </span>
                  <input
                    className="placeholder:text-muted-foreground h-8 w-full min-w-0 bg-transparent px-3 text-sm outline-none"
                    id="customer-phone"
                    onChange={(event) => updateField("localPhone", event.target.value)}
                    placeholder="812-3456-7890"
                    value={values.localPhone}
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="customer-status">
                  {customer ? "Status Akses Akun" : "Status Akun Awal"}
                </Label>
                <Select
                  onValueChange={(value) => {
                    if (value === "active" || value === "suspended") updateField("status", value);
                  }}
                  value={values.status}
                >
                  <SelectTrigger className="w-full" id="customer-status">
                    <SelectValue>{statusOptionLabels[values.status]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{statusOptionLabels.active}</SelectItem>
                    <SelectItem value="suspended">{statusOptionLabels.suspended}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 sm:col-span-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {customer
                      ? "Kirim Pemberitahuan Perubahan Data"
                      : "Kirim email selamat datang & instruksi portal ke pelanggan"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {customer
                      ? "Kirimkan ringkasan pembaruan profil ke WhatsApp dan email terdaftar."
                      : "Aktifkan agar informasi login dan panduan portal otomatis dikirim setelah disimpan."}
                  </p>
                </div>
                <Switch
                  aria-label="Kirim pemberitahuan ke pelanggan"
                  checked={values.notifyCustomer}
                  onCheckedChange={(checked) => updateField("notifyCustomer", checked)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  validation.isValid ? "bg-emerald-500" : "bg-amber-400",
                )}
              />
              <span>
                {validation.isValid
                  ? customer
                    ? `Terhubung dengan ${serviceCount} layanan aktif`
                    : "Form siap disimpan & divalidasi"
                  : validation.error}
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <Btn onClick={() => onOpenChange(false)} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">
                {customer ? (
                  <>
                    <Save aria-hidden="true" className="h-4 w-4" />
                    Simpan Perubahan
                  </>
                ) : (
                  <>
                    <UserPlus aria-hidden="true" className="h-4 w-4" />
                    Simpan Pelanggan
                  </>
                )}
              </Btn>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
