"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Badge, Btn } from "@/components/ui";
import { Button } from "@/components/ui/button";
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
import type { AdminCustomer, AdminHostingPackageTier } from "@/types";
import {
  deriveHostingUsername,
  generateHostingPassword,
  HOSTING_PACKAGE_QUOTAS,
  HOSTING_PERIOD_LABELS,
} from "./hosting-utils";

export interface HostingFormValues {
  customerId: number;
  customerName: string;
  domain: string;
  username: string;
  packageName: AdminHostingPackageTier;
  periodMonths: number;
  password: string;
}

interface HostingFormState {
  customerId: string;
  domain: string;
  packageName: AdminHostingPackageTier;
  periodMonths: string;
  password: string;
}

function getInitialHostingState(customers: AdminCustomer[]): HostingFormState {
  return {
    customerId: String(customers[0]?.id ?? ""),
    domain: "",
    packageName: "Starter",
    periodMonths: "12",
    password: generateHostingPassword(),
  };
}

export function HostingFormDialog({
  open,
  customers,
  existingDomains,
  existingUsernames,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  customers: AdminCustomer[];
  existingDomains: string[];
  existingUsernames: string[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: HostingFormValues) => void;
}) {
  const [values, setValues] = useState<HostingFormState>(() => getInitialHostingState(customers));
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (open) {
      setValues(getInitialHostingState(customers));
      setErrorMessage("");
    }
  }, [customers, open]);

  function updateField<Key extends keyof HostingFormState>(key: Key, value: HostingFormState[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrorMessage("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const domain = values.domain.trim().toLowerCase();
    const customer = customers.find((item) => String(item.id) === values.customerId);

    if (!customer) {
      setErrorMessage("Pilih pelanggan terlebih dahulu.");
      return;
    }
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
      setErrorMessage("Format domain belum benar. Contoh: tokoanda.com");
      return;
    }
    if (existingDomains.some((existing) => existing.toLowerCase() === domain)) {
      setErrorMessage(`Domain ${domain} sudah punya akun hosting.`);
      return;
    }
    if (values.password.trim().length < 6) {
      setErrorMessage("Password awal minimal 6 karakter.");
      return;
    }

    onSave({
      customerId: customer.id,
      customerName: customer.name,
      domain,
      username: deriveHostingUsername(domain, existingUsernames),
      packageName: values.packageName,
      periodMonths: Number(values.periodMonths),
      password: values.password.trim(),
    });
  }

  const selectedCustomer = customers.find((item) => String(item.id) === values.customerId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
          <div className="flex flex-wrap items-center gap-2.5">
            <DialogTitle className="text-lg font-bold text-slate-900">
              Buat Akun Hosting Baru
            </DialogTitle>
            <Badge status="Baru" />
          </div>
          <DialogDescription className="sr-only">
            Buat akun shared hosting baru untuk pelanggan dengan domain, paket, periode, dan
            password awal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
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
                <Label htmlFor="hosting-customer">Pelanggan</Label>
                <Select
                  onValueChange={(value) => {
                    if (value) updateField("customerId", value);
                  }}
                  value={values.customerId}
                >
                  <SelectTrigger className="w-full" id="hosting-customer">
                    <SelectValue>{selectedCustomer?.name ?? "Pilih pelanggan"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={String(customer.id)}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hosting-domain">
                  Nama domain <span className="text-red-600">*</span>
                </Label>
                <Input
                  autoFocus
                  id="hosting-domain"
                  onChange={(event) => updateField("domain", event.target.value)}
                  placeholder="contoh: tokoanda.com"
                  value={values.domain}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hosting-package">Paket hosting</Label>
                <Select
                  onValueChange={(value) => {
                    if (value === "Starter" || value === "Bisnis" || value === "Pro") {
                      updateField("packageName", value);
                    }
                  }}
                  value={values.packageName}
                >
                  <SelectTrigger className="w-full" id="hosting-package">
                    <SelectValue>{values.packageName}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(HOSTING_PACKAGE_QUOTAS) as AdminHostingPackageTier[]).map(
                      (tier) => (
                        <SelectItem key={tier} value={tier}>
                          {tier}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hosting-period">Periode</Label>
                <Select
                  onValueChange={(value) => {
                    if (value) updateField("periodMonths", value);
                  }}
                  value={values.periodMonths}
                >
                  <SelectTrigger className="w-full" id="hosting-period">
                    <SelectValue>{HOSTING_PERIOD_LABELS[values.periodMonths]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 bulan</SelectItem>
                    <SelectItem value="3">3 bulan</SelectItem>
                    <SelectItem value="6">6 bulan</SelectItem>
                    <SelectItem value="12">12 bulan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hosting-password">Password awal akun</Label>
                <div className="flex gap-2">
                  <Input
                    className="font-mono"
                    id="hosting-password"
                    onChange={(event) => updateField("password", event.target.value)}
                    value={values.password}
                  />
                  <Button
                    onClick={() => updateField("password", generateHostingPassword())}
                    type="button"
                    variant="outline"
                  >
                    <RefreshCw aria-hidden="true" className="h-4 w-4" />
                    Acak
                  </Button>
                </div>
                <p className="text-xs text-slate-500">
                  Username dibuat otomatis dari nama domain. Kirim kredensial ke pelanggan setelah
                  akun dibuat.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Btn onClick={() => onOpenChange(false)} variant="outline">
              Batal
            </Btn>
            <Btn type="submit">
              <Plus aria-hidden="true" className="h-4 w-4" />
              Buat akun
            </Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
