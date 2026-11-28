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
import { Switch } from "@/components/ui/switch";
import type { PanelDnsRecord, PanelDnsRecordType } from "@/types";

export interface DnsRecordFormValues {
  type: PanelDnsRecordType;
  name: string;
  content: string;
  ttl: number;
  priority?: number;
  proxied: boolean;
}

const DNS_TYPES: PanelDnsRecordType[] = ["A", "AAAA", "CNAME", "MX", "TXT"];
const TTL_OPTIONS = [
  { value: 300, label: "5 menit (300)" },
  { value: 1800, label: "30 menit (1800)" },
  { value: 3600, label: "1 jam (3600)" },
  { value: 86400, label: "1 hari (86400)" },
] as const;

export function DnsRecordDialog({
  open,
  domain,
  defaultIp,
  initialRecord,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  domain: string;
  defaultIp: string;
  initialRecord?: PanelDnsRecord;
  onOpenChange: (open: boolean) => void;
  onSave: (values: DnsRecordFormValues, editingId?: string) => void;
}) {
  const [type, setType] = useState<PanelDnsRecordType>("A");
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState(300);
  const [priority, setPriority] = useState(10);
  const [proxied, setProxied] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initialRecord) {
      setType(initialRecord.type);
      setName(initialRecord.name);
      setContent(initialRecord.content);
      setTtl(initialRecord.ttl);
      setPriority(initialRecord.priority ?? 10);
      setProxied(initialRecord.proxied);
    } else {
      setType("A");
      setName("");
      setContent(defaultIp);
      setTtl(300);
      setPriority(10);
      setProxied(true);
    }
    setError("");
  }, [open, initialRecord, defaultIp]);

  const supportsProxy = type === "A" || type === "AAAA" || type === "CNAME";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !content.trim()) {
      setError("Host/Name dan Content wajib diisi.");
      return;
    }

    onSave(
      {
        type,
        name: name.trim(),
        content: content.trim(),
        ttl,
        priority: type === "MX" ? priority : undefined,
        proxied: supportsProxy ? proxied : false,
      },
      initialRecord?.id,
    );
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {initialRecord ? "Edit DNS Record" : `Tambah DNS Record — ${domain}`}
          </DialogTitle>
          <DialogDescription>
            Perubahan akan dikirim ke PowerDNS dan disinkronkan ke Cloudflare NAT.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dns-type">Tipe Record</Label>
              <Select
                onValueChange={(value) => value && setType(value as PanelDnsRecordType)}
                value={type}
              >
                <SelectTrigger id="dns-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DNS_TYPES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dns-ttl">TTL</Label>
              <Select onValueChange={(value) => value && setTtl(Number(value))} value={String(ttl)}>
                <SelectTrigger id="dns-ttl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TTL_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={String(option.value)}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dns-name">Host / Name</Label>
            <Input
              className="font-mono"
              id="dns-name"
              onChange={(event) => setName(event.target.value)}
              placeholder="Gunakan @ untuk root, atau subdomain misal api / www"
              value={name}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dns-content">Content / Target</Label>
            <Input
              className="font-mono"
              id="dns-content"
              onChange={(event) => setContent(event.target.value)}
              placeholder={
                type === "A"
                  ? "103.147.22.45"
                  : type === "CNAME"
                    ? domain
                    : type === "TXT"
                      ? "v=spf1 a mx ~all"
                      : `mail.${domain}`
              }
              value={content}
            />
          </div>

          {type === "MX" && (
            <div className="space-y-1.5">
              <Label htmlFor="dns-priority">Prioritas MX</Label>
              <Input
                className="font-mono"
                id="dns-priority"
                max={65535}
                min={0}
                onChange={(event) => setPriority(Number(event.target.value) || 10)}
                type="number"
                value={priority}
              />
            </div>
          )}

          {supportsProxy && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-slate-800">Cloudflare Proxy (NAT Edge)</p>
                <p className="text-xs text-slate-500">
                  Sembunyikan IP asli server &amp; aktifkan proteksi DDoS untuk trafik web.
                </p>
              </div>
              <Switch
                aria-label="Aktifkan Cloudflare Proxy"
                checked={proxied}
                onCheckedChange={setProxied}
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <DialogFooter>
            <Btn onClick={() => onOpenChange(false)} variant="outline">
              Batal
            </Btn>
            <Btn type="submit">{initialRecord ? "Simpan Perubahan" : "Tambah Record"}</Btn>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
