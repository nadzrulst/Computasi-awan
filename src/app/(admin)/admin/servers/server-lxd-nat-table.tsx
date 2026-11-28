"use client";

import { useState } from "react";
import { ArrowUpRight, Network, Plus, Trash2 } from "lucide-react";
import { Badge, Btn, Card, CardHeader } from "@/components/ui";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AdminNatPortRule, AdminVpsInstance } from "@/types";

export interface NatRuleCreateValues {
  label: string;
  protocol: "TCP" | "UDP" | "TCP/UDP";
  publicPort: number;
  targetContainer: string;
  targetIp: string;
  targetPort: number;
  cloudflareProxied: boolean;
}

export function ServerLxdNatTable({
  publicIp,
  natRules,
  vpsInstances,
  onToggleNatRule,
  onDeleteNatRule,
  onAddNatRule,
}: {
  publicIp: string;
  natRules: AdminNatPortRule[];
  vpsInstances: AdminVpsInstance[];
  onToggleNatRule: (ruleId: number) => void;
  onDeleteNatRule: (ruleId: number) => void;
  onAddNatRule: (values: NatRuleCreateValues) => void;
}) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [publicPort, setPublicPort] = useState(2204);
  const [targetContainer, setTargetContainer] = useState("vps-budi01");
  const [targetIp, setTargetIp] = useState("10.120.44.101");
  const [targetPort, setTargetPort] = useState(22);
  const [cloudflareProxied, setCloudflareProxied] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!label.trim() || !targetContainer.trim() || !targetIp.trim()) return;
    onAddNatRule({
      label: label.trim(),
      protocol: "TCP",
      publicPort,
      targetContainer: targetContainer.trim(),
      targetIp: targetIp.trim(),
      targetPort,
      cloudflareProxied,
    });
    setLabel("");
    setPublicPort((port) => port + 1);
    setIsAddOpen(false);
  }

  return (
    <>
      <Card>
        <CardHeader
          title="Container LXD & Port Forwarding NAT"
          desc={`Mapping port publik ${publicIp} ke container LXD (hosting-server & vps-*).`}
          right={
            <Btn onClick={() => setIsAddOpen(true)} variant="outline">
              <Plus aria-hidden="true" className="h-4 w-4" />
              Tambah Rule NAT
            </Btn>
          }
        />
        <div className="p-4">
          <Tabs defaultValue="nat">
            <TabsList>
              <TabsTrigger value="nat">Port Forwarding NAT ({natRules.length})</TabsTrigger>
              <TabsTrigger value="containers">
                Container LXD ({vpsInstances.length + 1})
              </TabsTrigger>
            </TabsList>

            <TabsContent className="mt-4 overflow-x-auto" value="nat">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Deskripsi</th>
                    <th className="px-4 py-2.5 font-semibold">Port Publik</th>
                    <th className="px-4 py-2.5 font-semibold">Target LXD</th>
                    <th className="px-4 py-2.5 font-semibold">Cloudflare</th>
                    <th className="px-4 py-2.5 font-semibold">Aktif</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {natRules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-800">{rule.label}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                        {publicIp}:{rule.publicPort} ({rule.protocol})
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">{rule.targetContainer}</span>{" "}
                        → {rule.targetIp}:{rule.targetPort}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge status={rule.cloudflareProxied ? "Diproses" : "Nonaktif"}>
                          {rule.cloudflareProxied ? "Proxied" : "Direct NAT"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Switch
                          aria-label={`Aktifkan aturan NAT ${rule.label}`}
                          checked={rule.isActive}
                          onCheckedChange={() => onToggleNatRule(rule.id)}
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          aria-label={`Hapus rule NAT ${rule.label}`}
                          className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                          onClick={() => onDeleteNatRule(rule.id)}
                          size="icon"
                          type="button"
                          variant="ghost"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>

            <TabsContent className="mt-4 overflow-x-auto" value="containers">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Nama Container</th>
                    <th className="px-4 py-2.5 font-semibold">Peran</th>
                    <th className="px-4 py-2.5 font-semibold">Limit LXD</th>
                    <th className="px-4 py-2.5 font-semibold">IP Internal</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Kelola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                      hosting-server
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      Shared Hosting (OpenLiteSpeed + MariaDB + Pure-FTPd + PowerDNS)
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      2 vCPU · 4 GB RAM · 35 GB
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">10.120.44.10</td>
                    <td className="px-4 py-3">
                      <Badge status="Aktif">Running</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Btn href="/admin/hosting" variant="outline">
                        Akun Hosting <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Btn>
                    </td>
                  </tr>
                  {vpsInstances.map((vps) => (
                    <tr key={vps.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                        {vps.containerName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        VPS {vps.osImage} — {vps.customerName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {vps.vcpuLimit} vCPU · {vps.ramGbLimit} GB RAM · {vps.diskGbLimit} GB
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {vps.internalIp}
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={vps.powerState === "running" ? "Aktif" : "Nonaktif"}>
                          {vps.powerState === "running" ? "Running" : "Stopped"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Btn href="/admin/vps-instances" variant="outline">
                          Kelola VPS <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Btn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>
          </Tabs>
        </div>
      </Card>

      <Dialog onOpenChange={setIsAddOpen} open={isAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Network aria-hidden="true" className="h-5 w-5 text-blue-600" />
              <DialogTitle>Tambah Rule NAT Port Forwarding</DialogTitle>
            </div>
            <DialogDescription>
              Teruskan port publik {publicIp} ke container LXD via `lxc config device add proxy`.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="nat-label">Deskripsi Rule</Label>
              <Input
                id="nat-label"
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Contoh: SSH NAT — VPS Pelanggan Baru"
                required
                value={label}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nat-pub-port">Port Publik</Label>
                <Input
                  className="font-mono"
                  id="nat-pub-port"
                  max={65535}
                  min={1}
                  onChange={(event) => setPublicPort(Number(event.target.value) || 2204)}
                  type="number"
                  value={publicPort}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nat-target-port">Port Container</Label>
                <Input
                  className="font-mono"
                  id="nat-target-port"
                  max={65535}
                  min={1}
                  onChange={(event) => setTargetPort(Number(event.target.value) || 22)}
                  type="number"
                  value={targetPort}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nat-container">Container Target</Label>
                <Input
                  className="font-mono"
                  id="nat-container"
                  onChange={(event) => setTargetContainer(event.target.value)}
                  required
                  value={targetContainer}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nat-ip">IP Internal LXD</Label>
                <Input
                  className="font-mono"
                  id="nat-ip"
                  onChange={(event) => setTargetIp(event.target.value)}
                  required
                  value={targetIp}
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-700">
              <input
                checked={cloudflareProxied}
                className="h-4 w-4 accent-blue-600"
                onChange={(event) => setCloudflareProxied(event.target.checked)}
                type="checkbox"
              />
              Aktifkan proxy Cloudflare (hanya untuk port HTTP/HTTPS)
            </label>

            <DialogFooter>
              <Btn onClick={() => setIsAddOpen(false)} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">Simpan Rule NAT</Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
