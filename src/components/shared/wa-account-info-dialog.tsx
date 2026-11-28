"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, MessageSquareText, Send } from "lucide-react";
import { toast } from "sonner";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  buildHostingAccountInfoBox,
  buildHostingFullWhatsappMessage,
  buildHostingNameserverMessage,
  buildWhatsappUrl,
} from "@/lib/whatsapp";
import type { WaHostingAccountInfo } from "@/types";

export function WaAccountInfoDialog({
  info,
  onClose,
}: {
  info?: WaHostingAccountInfo;
  onClose: () => void;
}) {
  const [phoneInput, setPhoneInput] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setPhoneInput(info?.customerWhatsapp ?? "");
    setCopiedKey(null);
  }, [info]);

  const accountBox = info ? buildHostingAccountInfoBox(info) : "";
  const nameserverText = info
    ? buildHostingNameserverMessage(info.nameserver1, info.nameserver2)
    : "";
  const fullMessage = info ? buildHostingFullWhatsappMessage(info) : "";

  async function handleCopy(key: string, label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`${label} disalin ke clipboard.`);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      toast.info(`${label}: ${text}`);
    }
  }

  function handleSendWhatsapp(message: string) {
    const url = buildWhatsappUrl(phoneInput, message);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <Dialog
      open={Boolean(info)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {info && (
        <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <MessageSquareText aria-hidden="true" className="h-5 w-5 text-emerald-600" />
              <DialogTitle className="text-lg font-bold text-slate-900">
                Info Akun Hosting — {info.domain}
              </DialogTitle>
              <Badge status="Aktif">Siap Kirim WA</Badge>
            </div>
            <DialogDescription className="text-xs text-slate-500">
              Format pesan siap salin atau kirim langsung ke WhatsApp pelanggan (Client Area, Panel,
              FTP Pure-FTPd, MariaDB, dan Nameserver).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-6 py-5">
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1 space-y-1.5">
                <Label className="text-xs text-slate-600" htmlFor="wa-target-phone">
                  Nomor WhatsApp Tujuan {info.customerName ? `(${info.customerName})` : ""}
                </Label>
                <Input
                  id="wa-target-phone"
                  onChange={(event) => setPhoneInput(event.target.value)}
                  placeholder="Contoh: 0812-3456-7890"
                  type="tel"
                  value={phoneInput}
                />
              </div>
              <Button
                className="border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => handleSendWhatsapp(fullMessage)}
                type="button"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
                Kirim Lengkap via WA
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </Button>
            </div>

            <Tabs defaultValue="account">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="account">1. New Account Info</TabsTrigger>
                <TabsTrigger value="nameserver">2. Set Nameserver</TabsTrigger>
                <TabsTrigger value="fields">3. Salin Per Field</TabsTrigger>
              </TabsList>

              <TabsContent className="mt-3 space-y-3" value="account">
                <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {accountBox}
                </pre>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    onClick={() => handleCopy("box", "New Account Info", accountBox)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {copiedKey === "box" ? (
                      <Check aria-hidden="true" className="text-emerald-600" />
                    ) : (
                      <Copy aria-hidden="true" />
                    )}
                    Salin New Account Info
                  </Button>
                  <Button
                    onClick={() => handleSendWhatsapp(accountBox)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Send aria-hidden="true" />
                    Kirim Kotak Info ke WA
                  </Button>
                </div>
              </TabsContent>

              <TabsContent className="mt-3 space-y-3" value="nameserver">
                <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {nameserverText}
                </pre>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    onClick={() => handleCopy("ns", "Instruksi Nameserver", nameserverText)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {copiedKey === "ns" ? (
                      <Check aria-hidden="true" className="text-emerald-600" />
                    ) : (
                      <Copy aria-hidden="true" />
                    )}
                    Salin Nameserver
                  </Button>
                  <Button
                    onClick={() => handleSendWhatsapp(nameserverText)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Send aria-hidden="true" />
                    Kirim Nameserver ke WA
                  </Button>
                </div>
              </TabsContent>

              <TabsContent className="mt-3" value="fields">
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
                  {[
                    { key: "domain", label: "Domain", value: info.domain },
                    { key: "ip", label: "IP Server (NAT)", value: info.serverIp },
                    { key: "user", label: "Username Panel / FTP", value: info.username },
                    { key: "pass", label: "Password Panel / FTP", value: info.password },
                    { key: "root", label: "HomeRoot", value: info.homeRoot },
                    { key: "panel", label: "URL Panel", value: info.panelUrl },
                    { key: "client", label: "URL Client Area", value: info.clientAreaUrl },
                    { key: "ns1", label: "NameServer 1", value: info.nameserver1 },
                    { key: "ns2", label: "NameServer 2", value: info.nameserver2 },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-500">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <code className="font-mono font-semibold text-slate-900">{item.value}</code>
                        <Button
                          onClick={() => handleCopy(item.key, item.label, item.value)}
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          {copiedKey === item.key ? (
                            <Check aria-hidden="true" className="text-emerald-600" />
                          ) : (
                            <Copy aria-hidden="true" />
                          )}
                          Salin
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <DialogFooter className="mx-0 mb-0 flex-wrap justify-between border-t border-slate-200 bg-slate-50 px-6 py-4 sm:justify-between">
            <Button
              onClick={() => handleCopy("full", "Pesan lengkap WA", fullMessage)}
              type="button"
              variant="outline"
            >
              {copiedKey === "full" ? (
                <Check aria-hidden="true" className="text-emerald-600" />
              ) : (
                <Copy aria-hidden="true" />
              )}
              Salin Semua (Info + NS)
            </Button>
            <Btn onClick={onClose}>Tutup</Btn>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
