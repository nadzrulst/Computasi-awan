"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Terminal } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AdminCustomer, AdminVpsRuntimeType } from "@/types";
import { generateHostingPassword } from "../hosting/hosting-utils";
import {
  buildLxdProvisionPreview,
  HOST_SERVER_CAPACITY,
  VPS_OS_PRESETS,
} from "./vps-instance-utils";

export interface VpsInstanceCreateValues {
  containerName: string;
  runtimeType: AdminVpsRuntimeType;
  osImage: string;
  customerId?: number;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  packageName: string;
  vcpuLimit: number;
  ramGbLimit: number;
  diskGbLimit: number;
  publicIp: string;
  natPort: number;
  username: string;
  password: string;
  periodMonths: number;
}

export function VpsInstanceCreateDialog({
  open,
  customers,
  existingContainers,
  nextSuggestedPort,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  customers: AdminCustomer[];
  existingContainers: string[];
  nextSuggestedPort: number;
  onOpenChange: (open: boolean) => void;
  onSave: (values: VpsInstanceCreateValues) => void;
}) {
  const [selectedCustomerId, setSelectedCustomerId] = useState("new");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [containerName, setContainerName] = useState("");
  const [osImage, setOsImage] = useState(VPS_OS_PRESETS[0].value);
  const [packageName, setPackageName] = useState("VPS Linux Basic");
  const [vcpuLimit, setVcpuLimit] = useState(2);
  const [ramGbLimit, setRamGbLimit] = useState(2);
  const [diskGbLimit, setDiskGbLimit] = useState(20);
  const [natPort, setNatPort] = useState(nextSuggestedPort);
  const [username, setUsername] = useState("user_vps01");
  const [password, setPassword] = useState("");
  const [periodMonths, setPeriodMonths] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setSelectedCustomerId("new");
    setCustomerName("");
    setCustomerEmail("");
    setCustomerWhatsapp("");
    setContainerName(`vps-client${String(existingContainers.length + 1).padStart(2, "0")}`);
    setOsImage(VPS_OS_PRESETS[0].value);
    setPackageName("VPS Linux Basic");
    setVcpuLimit(2);
    setRamGbLimit(2);
    setDiskGbLimit(20);
    setNatPort(nextSuggestedPort);
    setUsername(`user_vps${String(existingContainers.length + 1).padStart(2, "0")}`);
    setPassword(generateHostingPassword());
    setPeriodMonths(1);
    setError("");
  }, [open, existingContainers.length, nextSuggestedPort]);

  function handleSelectCustomer(value: string) {
    setSelectedCustomerId(value);
    if (value === "new") {
      setCustomerName("");
      setCustomerEmail("");
      setCustomerWhatsapp("");
      return;
    }
    const customer = customers.find((item) => String(item.id) === value);
    if (customer) {
      setCustomerName(customer.name);
      setCustomerEmail(customer.email);
      setCustomerWhatsapp(customer.phone);
      const slug = customer.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 8);
      if (slug) {
        setContainerName(`vps-${slug}`);
        setUsername(`user_${slug}`);
      }
    }
  }

  const selectedPreset = VPS_OS_PRESETS.find((item) => item.value === osImage) ?? VPS_OS_PRESETS[0];

  const previewCli = buildLxdProvisionPreview({
    containerName,
    osImage,
    vcpuLimit,
    ramGbLimit,
    diskGbLimit,
    natPort,
    username,
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedContainer = containerName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");

    if (!cleanedContainer || !customerName.trim() || !username.trim() || !password.trim()) {
      setError("Nama container, pelanggan, username, dan password wajib diisi.");
      return;
    }
    if (existingContainers.includes(cleanedContainer)) {
      setError(`Nama container "${cleanedContainer}" sudah terpakai.`);
      return;
    }

    onSave({
      containerName: cleanedContainer,
      runtimeType: selectedPreset.runtimeType,
      osImage,
      customerId: selectedCustomerId === "new" ? undefined : Number(selectedCustomerId),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim() || `${username.trim()}@cloudnova.id`,
      customerWhatsapp: customerWhatsapp.trim(),
      packageName: packageName.trim() || "VPS Linux Basic",
      vcpuLimit,
      ramGbLimit,
      diskGbLimit,
      publicIp: HOST_SERVER_CAPACITY.publicIp,
      natPort,
      username: username.trim(),
      password: password.trim(),
      periodMonths,
    });
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
          <div className="flex items-center gap-2">
            <Terminal aria-hidden="true" className="h-5 w-5 text-blue-600" />
            <DialogTitle className="text-lg font-bold text-slate-900">
              Buat Instance VPS Baru (LXD)
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500">
            Alokasikan container LXD di host {HOST_SERVER_CAPACITY.hostname} (
            {HOST_SERVER_CAPACITY.vcpuTotal} Core · {HOST_SERVER_CAPACITY.ramGbTotal} GB RAM ·{" "}
            {HOST_SERVER_CAPACITY.diskGbTotal} GB), lalu kirim info login ke WA.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4 px-6 py-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="vps-customer">Pelanggan</Label>
              <Select
                onValueChange={(value) => value && handleSelectCustomer(value)}
                value={selectedCustomerId}
              >
                <SelectTrigger id="vps-customer">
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
            <div className="space-y-1.5">
              <Label htmlFor="vps-os">OS Image (LXD / VM)</Label>
              <Select onValueChange={(value) => value && setOsImage(value)} value={osImage}>
                <SelectTrigger id="vps-os">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VPS_OS_PRESETS.map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="vps-cust-name">Nama Pelanggan</Label>
              <Input
                id="vps-cust-name"
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Nama pembeli"
                value={customerName}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-cust-wa">No. WhatsApp</Label>
              <Input
                id="vps-cust-wa"
                onChange={(event) => setCustomerWhatsapp(event.target.value)}
                placeholder="0812-3456-7890"
                type="tel"
                value={customerWhatsapp}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-cust-email">Email</Label>
              <Input
                id="vps-cust-email"
                onChange={(event) => setCustomerEmail(event.target.value)}
                placeholder="user@email.com"
                type="email"
                value={customerEmail}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="vps-container">Nama Container LXD</Label>
              <Input
                className="font-mono"
                id="vps-container"
                onChange={(event) => setContainerName(event.target.value)}
                placeholder="vps-budi01"
                value={containerName}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-package">Nama Paket</Label>
              <Input
                id="vps-package"
                onChange={(event) => setPackageName(event.target.value)}
                value={packageName}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-period">Durasi (Bulan)</Label>
              <Select
                onValueChange={(value) => value && setPeriodMonths(Number(value))}
                value={String(periodMonths)}
              >
                <SelectTrigger id="vps-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 3, 6, 12].map((months) => (
                    <SelectItem key={months} value={String(months)}>
                      {months} bulan
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="vps-cpu">Limit vCPU</Label>
              <Input
                id="vps-cpu"
                max={4}
                min={1}
                onChange={(event) => setVcpuLimit(Number(event.target.value) || 1)}
                type="number"
                value={vcpuLimit}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-ram">Limit RAM (GB)</Label>
              <Input
                id="vps-ram"
                max={8}
                min={1}
                onChange={(event) => setRamGbLimit(Number(event.target.value) || 1)}
                type="number"
                value={ramGbLimit}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-disk">Quota Disk (GB)</Label>
              <Input
                id="vps-disk"
                max={80}
                min={5}
                onChange={(event) => setDiskGbLimit(Number(event.target.value) || 10)}
                type="number"
                value={diskGbLimit}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-port">
                Port NAT ({selectedPreset.runtimeType === "lxd_linux" ? "SSH" : "RDP"})
              </Label>
              <Input
                className="font-mono"
                id="vps-port"
                max={65535}
                min={1024}
                onChange={(event) => setNatPort(Number(event.target.value) || nextSuggestedPort)}
                type="number"
                value={natPort}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="vps-username">Username Login (sudo)</Label>
              <Input
                className="font-mono"
                id="vps-username"
                onChange={(event) => setUsername(event.target.value)}
                value={username}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vps-password">Password Awal</Label>
              <div className="flex gap-2">
                <Input
                  className="font-mono"
                  id="vps-password"
                  onChange={(event) => setPassword(event.target.value)}
                  value={password}
                />
                <Button
                  aria-label="Buat password acak"
                  onClick={() => setPassword(generateHostingPassword())}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600">
              Pratinjau Perintah LXD (dieksekusi backend Go nanti)
            </p>
            <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100">
              {previewCli}
            </pre>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <DialogFooter className="mx-0 mb-0 border-t border-slate-200 pt-4">
            <Btn onClick={() => onOpenChange(false)} variant="outline">
              Batal
            </Btn>
            <Btn type="submit">Buat Container &amp; Buka Info WA</Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
