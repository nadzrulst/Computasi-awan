"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, Route, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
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
import { cn } from "@/lib/utils";
import type { AdminIpPoolProtocol, AdminIpPoolStatus, AdminIpPortPoolEntry } from "@/types";

type PoolFilter = "all" | AdminIpPoolStatus;

const STATUS_META: Record<AdminIpPoolStatus, { badge: string; label: string }> = {
  available: { badge: "Tersedia", label: "Tersedia" },
  assigned: { badge: "Diproses", label: "Terpakai" },
  reserved: { badge: "Perhatian", label: "Reserved" },
  issue: { badge: "Gangguan", label: "Bermasalah" },
};

const FILTER_TABS: ReadonlyArray<{ value: PoolFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "available", label: "Tersedia" },
  { value: "assigned", label: "Terpakai" },
  { value: "reserved", label: "Reserved" },
  { value: "issue", label: "Bermasalah" },
];

export function AdminIpPool({ initialEntries }: { initialEntries: AdminIpPortPoolEntry[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PoolFilter>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [publicIp, setPublicIp] = useState("103.147.22.45");
  const [startPort, setStartPort] = useState(2206);
  const [count, setCount] = useState(5);
  const [protocol, setProtocol] = useState<AdminIpPoolProtocol>("SSH");

  const visibleEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesQuery =
        entry.publicIp.includes(query) ||
        String(entry.natPort).includes(query) ||
        entry.protocol.toLowerCase().includes(query) ||
        (entry.assignedTarget?.toLowerCase().includes(query) ?? false) ||
        (entry.customerName?.toLowerCase().includes(query) ?? false);
      const matchesStatus = statusFilter === "all" || entry.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [entries, search, statusFilter]);

  const availableCount = entries.filter((item) => item.status === "available").length;
  const assignedCount = entries.filter((item) => item.status === "assigned").length;
  const issueOrReservedCount = entries.filter(
    (item) => item.status === "reserved" || item.status === "issue",
  ).length;

  function handleAddPortRange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO backend: POST /api/admin/ip-pool/batch
    const existingPorts = new Set(entries.map((item) => `${item.publicIp}:${item.natPort}`));
    const created: AdminIpPortPoolEntry[] = [];
    let nextId = Math.max(0, ...entries.map((item) => item.id)) + 1;

    for (let index = 0; index < count; index += 1) {
      const port = startPort + index;
      if (existingPorts.has(`${publicIp}:${port}`)) continue;
      created.push({
        id: nextId,
        publicIp: publicIp.trim(),
        natPort: port,
        protocol,
        status: "available",
        note: `Slot ${protocol} baru siap dialokasikan`,
      });
      nextId += 1;
    }

    if (created.length === 0) {
      toast.error("Semua port di rentang tersebut sudah terdaftar.");
      return;
    }

    setEntries((current) => [...current, ...created]);
    setIsAddOpen(false);
    setStartPort(startPort + count);
    toast.success(`${created.length} slot port NAT berhasil ditambahkan ke pool.`);
  }

  function handleToggleIssue(entry: AdminIpPortPoolEntry) {
    // TODO backend: PATCH /api/admin/ip-pool/:id
    const nextStatus: AdminIpPoolStatus = entry.status === "issue" ? "available" : "issue";
    setEntries((current) =>
      current.map((item) => (item.id === entry.id ? { ...item, status: nextStatus } : item)),
    );
    toast.success(
      nextStatus === "issue"
        ? `Port ${entry.natPort} ditandai bermasalah.`
        : `Port ${entry.natPort} dikembalikan ke status Tersedia.`,
    );
  }

  function handleReleasePort(entry: AdminIpPortPoolEntry) {
    // TODO backend: POST /api/admin/ip-pool/:id/release
    setEntries((current) =>
      current.map((item) =>
        item.id === entry.id
          ? {
              ...item,
              status: "available",
              assignedTarget: undefined,
              customerName: undefined,
              internalTarget: undefined,
              note: "Dilepas manual, siap dipakai ulang",
            }
          : item,
      ),
    );
    toast.success(`Port ${entry.natPort} dibebaskan kembali ke pool.`);
  }

  function handleDelete(entryId: number) {
    // TODO backend: DELETE /api/admin/ip-pool/:id
    setEntries((current) => current.filter((item) => item.id !== entryId));
    toast.success("Slot port dihapus dari pool.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="IP Pool & Port Forwarding NAT"
        desc="Inventaris port NAT publik pada host Ubuntu Server agar alokasi SSH/RDP container LXD tidak pernah bentrok."
        right={
          <Btn onClick={() => setIsAddOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah Rentang Port
          </Btn>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Slot Port", value: entries.length, border: "border-l-slate-500" },
          {
            label: "Tersedia (Kosong)",
            value: availableCount,
            border: "border-l-emerald-500",
            color: "text-emerald-700",
          },
          {
            label: "Terpakai Aktif",
            value: assignedCount,
            border: "border-l-blue-500",
            color: "text-blue-700",
          },
          {
            label: "Reserved / Bermasalah",
            value: issueOrReservedCount,
            border: "border-l-amber-500",
            color: "text-amber-700",
          },
        ].map((stat) => (
          <Card key={stat.label} className={cn("border-l-4 p-4 sm:p-5", stat.border)}>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p
              className={cn(
                "mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
                stat.color ?? "text-slate-900",
              )}
            >
              {stat.value}
            </p>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader
          title="Daftar IP & Port NAT"
          desc={`${visibleEntries.length} dari ${entries.length} slot port`}
        />
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <label className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <Input
              aria-label="Cari port NAT atau container"
              className="h-10 pl-9"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nomor port, IP publik, container LXD, atau pelanggan…"
              type="search"
              value={search}
            />
          </label>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {FILTER_TABS.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  aria-selected={isActive}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )}
                  onClick={() => setStatusFilter(tab.value)}
                  role="tab"
                  type="button"
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <EmptyState
            icon={Route}
            title="Tidak ada slot port yang cocok"
            desc="Ubah filter pencarian atau tambahkan rentang port NAT baru."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">IP Publik : Port</th>
                  <th className="px-5 py-3 font-semibold">Protokol</th>
                  <th className="px-5 py-3 font-semibold">Dipakai Oleh</th>
                  <th className="px-5 py-3 font-semibold">Target Internal LXD</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleEntries.map((entry) => {
                  const meta = STATUS_META[entry.status];
                  return (
                    <tr key={entry.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {entry.publicIp}:{entry.natPort}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {entry.protocol}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {entry.assignedTarget ? (
                          <>
                            <p className="font-mono text-xs font-semibold text-slate-900">
                              {entry.assignedTarget}
                            </p>
                            <p className="text-xs text-slate-500">{entry.customerName}</p>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">{entry.note ?? "—"}</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        {entry.internalTarget ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <Badge status={meta.badge}>{meta.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          {(entry.status === "assigned" || entry.status === "reserved") && (
                            <Button
                              onClick={() => handleReleasePort(entry)}
                              size="sm"
                              type="button"
                              variant="outline"
                            >
                              Bebaskan
                            </Button>
                          )}
                          {(entry.status === "available" || entry.status === "issue") && (
                            <Button
                              onClick={() => handleToggleIssue(entry)}
                              size="sm"
                              type="button"
                              variant="outline"
                            >
                              {entry.status === "issue" ? (
                                <>
                                  <CheckCircle2 aria-hidden="true" />
                                  Normal
                                </>
                              ) : (
                                <>
                                  <AlertTriangle aria-hidden="true" />
                                  Bermasalah
                                </>
                              )}
                            </Button>
                          )}
                          {entry.status === "available" && (
                            <Button
                              aria-label={`Hapus slot port ${entry.natPort}`}
                              className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                              onClick={() => handleDelete(entry.id)}
                              size="icon"
                              type="button"
                              variant="ghost"
                            >
                              <Trash2 aria-hidden="true" className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog onOpenChange={setIsAddOpen} open={isAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Rentang Port NAT</DialogTitle>
            <DialogDescription>
              Tambahkan beberapa slot port sekaligus agar siap dipakai saat membuat container LXD
              baru.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleAddPortRange}>
            <div className="space-y-1.5">
              <Label htmlFor="pool-ip">IP Publik Host</Label>
              <Input
                className="font-mono"
                id="pool-ip"
                onChange={(event) => setPublicIp(event.target.value)}
                required
                value={publicIp}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pool-start">Port Mulai</Label>
                <Input
                  className="font-mono"
                  id="pool-start"
                  max={65500}
                  min={1024}
                  onChange={(event) => setStartPort(Number(event.target.value) || 2206)}
                  type="number"
                  value={startPort}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pool-count">Jumlah Slot</Label>
                <Input
                  id="pool-count"
                  max={50}
                  min={1}
                  onChange={(event) => setCount(Number(event.target.value) || 1)}
                  type="number"
                  value={count}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pool-proto">Protokol</Label>
                <Select
                  onValueChange={(value) => value && setProtocol(value as AdminIpPoolProtocol)}
                  value={protocol}
                >
                  <SelectTrigger id="pool-proto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SSH">SSH</SelectItem>
                    <SelectItem value="RDP">RDP</SelectItem>
                    <SelectItem value="WEB">WEB</SelectItem>
                    <SelectItem value="FTP">FTP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Btn onClick={() => setIsAddOpen(false)} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">Tambahkan {count} Slot</Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
