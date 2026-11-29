"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, CardHeader, PageHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type { AdminBankAccount, AdminSystemSettings } from "@/types";

export function AdminSettings({ initialSettings }: { initialSettings: AdminSystemSettings }) {
  const [settings, setSettings] = useState(initialSettings);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newBankName, setNewBankName] = useState("");
  const [newAccountNumber, setNewAccountNumber] = useState("");
  const [newAccountHolder, setNewAccountHolder] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiFetch<Partial<AdminSystemSettings>>("/admin/settings")
      .then((remote) => {
        if (cancelled) return;
        setSettings((prev) => ({ ...prev, ...remote }));
        setIsLiveBackend(true);
      })
      .catch(() => {
        if (!cancelled) setIsLiveBackend(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function updateField<K extends keyof AdminSystemSettings>(key: K, value: AdminSystemSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(sectionLabel: string) {
    setIsSaving(true);
    try {
      const saved = await apiFetch<Partial<AdminSystemSettings>>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });
      setSettings((prev) => ({ ...prev, ...saved }));
      setIsLiveBackend(true);
      toast.success(`Pengaturan ${sectionLabel} berhasil disimpan ke server.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Gagal menyimpan pengaturan ${sectionLabel}.`));
    } finally {
      setIsSaving(false);
    }
  }

  function handleAddBank() {
    if (!newBankName.trim() || !newAccountNumber.trim() || !newAccountHolder.trim()) {
      toast.error("Lengkapi nama bank, nomor rekening, dan atas nama.");
      return;
    }
    const created: AdminBankAccount = {
      id: `bank-${Date.now()}`,
      bankName: newBankName.trim(),
      accountNumber: newAccountNumber.trim(),
      accountHolder: newAccountHolder.trim(),
    };
    updateField("bankAccounts", [...settings.bankAccounts, created]);
    setNewBankName("");
    setNewAccountNumber("");
    setNewAccountHolder("");
    toast.success(`Rekening ${created.bankName} ditambahkan.`);
  }

  function handleRemoveBank(id: string) {
    updateField(
      "bankAccounts",
      settings.bankAccounts.filter((item) => item.id !== id),
    );
    toast.success("Rekening transfer dihapus.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Sistem & Template WA"
        desc="Konfigurasi nomor WhatsApp billing, rekening transfer, Nameserver PowerDNS, Cloudflare NAT, dan template pesan otomatis."
        right={
          <Badge status={isLiveBackend ? "Live" : "Menunggu"}>
            {isLiveBackend ? "Backend Live" : "Mode Demo (Login Admin)"}
          </Badge>
        }
      />

      <Tabs defaultValue="general">
        <TabsList className="flex-wrap">
          <TabsTrigger value="general">Umum &amp; Rekening WA</TabsTrigger>
          <TabsTrigger value="dns">Server, PowerDNS &amp; Cloudflare</TabsTrigger>
          <TabsTrigger value="templates">Template Pesan WA</TabsTrigger>
          <TabsTrigger value="billing">Aturan Billing &amp; Suspend</TabsTrigger>
        </TabsList>

        <TabsContent className="mt-4 space-y-5" value="general">
          <Card>
            <CardHeader
              title="Identitas Brand & Kontak WhatsApp"
              desc="Digunakan di faktur pelanggan dan tombol konfirmasi transfer WA."
            />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="set-brand">Nama Brand</Label>
                  <Input
                    id="set-brand"
                    onChange={(event) => updateField("brandName", event.target.value)}
                    value={settings.brandName}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-wa">Nomor WhatsApp Admin (62...)</Label>
                  <Input
                    className="font-mono"
                    id="set-wa"
                    onChange={(event) => updateField("adminWhatsapp", event.target.value)}
                    value={settings.adminWhatsapp}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-email">Email Support</Label>
                  <Input
                    id="set-email"
                    onChange={(event) => updateField("supportEmail", event.target.value)}
                    type="email"
                    value={settings.supportEmail}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Btn disabled={isSaving} onClick={() => handleSave("umum & WhatsApp")}>
                  <Save aria-hidden="true" className="h-4 w-4" />
                  {isSaving ? "Menyimpan…" : "Simpan Identitas"}
                </Btn>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Rekening Transfer Pembayaran"
              desc="Ditampilkan di halaman detail tagihan Client Area sebelum konfirmasi WA."
            />
            <div className="space-y-4 p-5">
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {settings.bankAccounts.map((bank) => (
                  <div
                    key={bank.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{bank.bankName}</p>
                      <p className="font-mono text-xs text-slate-600">
                        {bank.accountNumber} · a.n. {bank.accountHolder}
                      </p>
                    </div>
                    <Button
                      aria-label={`Hapus rekening ${bank.bankName}`}
                      className="text-slate-500 hover:text-red-600"
                      onClick={() => handleRemoveBank(bank.id)}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4">
                <Input
                  onChange={(event) => setNewBankName(event.target.value)}
                  placeholder="Nama Bank / E-Wallet"
                  value={newBankName}
                />
                <Input
                  className="font-mono"
                  onChange={(event) => setNewAccountNumber(event.target.value)}
                  placeholder="Nomor Rekening"
                  value={newAccountNumber}
                />
                <Input
                  onChange={(event) => setNewAccountHolder(event.target.value)}
                  placeholder="Atas Nama"
                  value={newAccountHolder}
                />
                <Button onClick={handleAddBank} type="button" variant="outline">
                  <Plus aria-hidden="true" />
                  Tambah Rekening
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent className="mt-4" value="dns">
          <Card>
            <CardHeader
              title="Konfigurasi Server, Nameserver, PowerDNS & Cloudflare NAT"
              desc="Nilai default saat provisioning akun baru dan integrasi API backend Go."
            />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="set-ns1">NameServer 1</Label>
                  <Input
                    className="font-mono"
                    id="set-ns1"
                    onChange={(event) => updateField("nameserver1", event.target.value)}
                    value={settings.nameserver1}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-ns2">NameServer 2</Label>
                  <Input
                    className="font-mono"
                    id="set-ns2"
                    onChange={(event) => updateField("nameserver2", event.target.value)}
                    value={settings.nameserver2}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-ip">IP Publik Server (NAT)</Label>
                  <Input
                    className="font-mono"
                    id="set-ip"
                    onChange={(event) => updateField("publicNatIp", event.target.value)}
                    value={settings.publicNatIp}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="set-panel-url">URL Login Panel</Label>
                  <Input
                    className="font-mono"
                    id="set-panel-url"
                    onChange={(event) => updateField("panelUrl", event.target.value)}
                    value={settings.panelUrl}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-client-url">URL Login Client Area</Label>
                  <Input
                    className="font-mono"
                    id="set-client-url"
                    onChange={(event) => updateField("clientAreaUrl", event.target.value)}
                    value={settings.clientAreaUrl}
                  />
                </div>
              </div>

              <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="set-pdns-url">PowerDNS API Endpoint</Label>
                  <Input
                    className="font-mono"
                    id="set-pdns-url"
                    onChange={(event) => updateField("powerDnsEndpoint", event.target.value)}
                    value={settings.powerDnsEndpoint}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-pdns-key">PowerDNS API Key</Label>
                  <Input
                    className="font-mono"
                    id="set-pdns-key"
                    onChange={(event) => updateField("powerDnsApiKeyMasked", event.target.value)}
                    value={settings.powerDnsApiKeyMasked}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-cf-zone">Cloudflare Zone ID</Label>
                  <Input
                    className="font-mono"
                    id="set-cf-zone"
                    onChange={(event) => updateField("cloudflareZoneId", event.target.value)}
                    value={settings.cloudflareZoneId}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-cf-token">Cloudflare API Token</Label>
                  <Input
                    className="font-mono"
                    id="set-cf-token"
                    onChange={(event) => updateField("cloudflareTokenMasked", event.target.value)}
                    value={settings.cloudflareTokenMasked}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Btn disabled={isSaving} onClick={() => handleSave("server & DNS")}>
                  <Save aria-hidden="true" className="h-4 w-4" />
                  {isSaving ? "Menyimpan…" : "Simpan Konfigurasi DNS"}
                </Btn>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent className="mt-4" value="templates">
          <Card>
            <CardHeader
              title="Template Pesan WhatsApp"
              desc="Sesuaikan format teks yang disalin atau dikirim ke pembeli setelah aktivasi."
            />
            <div className="space-y-5 p-5">
              <div className="space-y-1.5">
                <Label htmlFor="tpl-hosting">Template New Account Info (Shared Hosting)</Label>
                <Textarea
                  className="font-mono text-xs"
                  id="tpl-hosting"
                  onChange={(event) => updateField("waTemplateHosting", event.target.value)}
                  rows={10}
                  value={settings.waTemplateHosting}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tpl-vps">Template New VPS Info (LXD / RDP)</Label>
                <Textarea
                  className="font-mono text-xs"
                  id="tpl-vps"
                  onChange={(event) => updateField("waTemplateVps", event.target.value)}
                  rows={7}
                  value={settings.waTemplateVps}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tpl-reminder">Template Pengingat Jatuh Tempo WA</Label>
                <Textarea
                  className="text-xs"
                  id="tpl-reminder"
                  onChange={(event) => updateField("waTemplateReminder", event.target.value)}
                  rows={3}
                  value={settings.waTemplateReminder}
                />
              </div>

              <div className="flex justify-end">
                <Btn disabled={isSaving} onClick={() => handleSave("template WhatsApp")}>
                  <Save aria-hidden="true" className="h-4 w-4" />
                  {isSaving ? "Menyimpan…" : "Simpan Template WA"}
                </Btn>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent className="mt-4" value="billing">
          <Card>
            <CardHeader
              title="Aturan Jatuh Tempo & Auto-Suspend"
              desc="Jadwal pengingat dan penangguhan otomatis saat layanan melewati jatuh tempo."
            />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rule-remind">Pengingat Sebelum Jatuh Tempo (Hari)</Label>
                  <Input
                    id="rule-remind"
                    min={1}
                    onChange={(event) =>
                      updateField("reminderDaysBeforeDue", Number(event.target.value) || 3)
                    }
                    type="number"
                    value={settings.reminderDaysBeforeDue}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rule-suspend">Auto-Suspend Setelah Lewat (Hari)</Label>
                  <Input
                    id="rule-suspend"
                    min={1}
                    onChange={(event) =>
                      updateField("autoSuspendAfterDays", Number(event.target.value) || 3)
                    }
                    type="number"
                    value={settings.autoSuspendAfterDays}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rule-terminate">Auto-Terminate Setelah Lewat (Hari)</Label>
                  <Input
                    id="rule-terminate"
                    min={3}
                    onChange={(event) =>
                      updateField("autoTerminateAfterDays", Number(event.target.value) || 14)
                    }
                    type="number"
                    value={settings.autoTerminateAfterDays}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Btn disabled={isSaving} onClick={() => handleSave("aturan billing")}>
                  <Save aria-hidden="true" className="h-4 w-4" />
                  {isSaving ? "Menyimpan…" : "Simpan Aturan Billing"}
                </Btn>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
