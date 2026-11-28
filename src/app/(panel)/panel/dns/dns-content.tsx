"use client";

import { useMemo, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, CardHeader, PageHeader } from "@/components/ui";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { PanelDnsRecord, PanelDnsRecordType, PanelDnsZone } from "@/types";
import { DnsNameserverCard } from "./dns-nameserver-card";
import { DnsRecordDialog, type DnsRecordFormValues } from "./dns-record-dialog";
import { DnsRecordTable } from "./dns-record-table";

type DnsTypeFilter = "ALL" | PanelDnsRecordType;

const FILTER_TYPES: DnsTypeFilter[] = ["ALL", "A", "AAAA", "CNAME", "MX", "TXT"];

export function DnsContent({ initialZones }: { initialZones: PanelDnsZone[] }) {
  const [zones, setZones] = useState(initialZones);
  const [selectedDomain, setSelectedDomain] = useState(initialZones[0]?.domain ?? "");
  const [typeFilter, setTypeFilter] = useState<DnsTypeFilter>("ALL");
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PanelDnsRecord>();
  const [isSyncing, setIsSyncing] = useState(false);

  const activeZone = useMemo(
    () => zones.find((zone) => zone.domain === selectedDomain) ?? zones[0],
    [zones, selectedDomain],
  );

  const visibleRecords = useMemo(() => {
    if (!activeZone) return [];
    const query = search.trim().toLowerCase();
    return activeZone.records.filter((record) => {
      const matchesType = typeFilter === "ALL" || record.type === typeFilter;
      const matchesQuery =
        record.name.toLowerCase().includes(query) ||
        record.content.toLowerCase().includes(query) ||
        record.type.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [activeZone, search, typeFilter]);

  function handleSaveRecord(values: DnsRecordFormValues, editingId?: string) {
    if (!activeZone) return;
    // TODO backend: POST/PUT /api/panel/dns/:domain/records (PowerDNS + Cloudflare API)
    setZones((current) =>
      current.map((zone) => {
        if (zone.domain !== activeZone.domain) return zone;
        if (editingId) {
          return {
            ...zone,
            records: zone.records.map((rec) =>
              rec.id === editingId ? { ...rec, ...values } : rec,
            ),
          };
        }
        const nextRecord: PanelDnsRecord = {
          id: `dns-${Date.now()}`,
          ...values,
        };
        return { ...zone, records: [nextRecord, ...zone.records] };
      }),
    );
    setIsDialogOpen(false);
    setEditingRecord(undefined);
    toast.success(
      editingId
        ? `Record ${values.type} (${values.name}) diperbarui di PowerDNS.`
        : `Record ${values.type} (${values.name}) ditambahkan ke zona ${activeZone.domain}.`,
    );
  }

  function handleDeleteRecord(record: PanelDnsRecord) {
    if (!activeZone) return;
    // TODO backend: DELETE /api/panel/dns/:domain/records/:id
    setZones((current) =>
      current.map((zone) =>
        zone.domain === activeZone.domain
          ? { ...zone, records: zone.records.filter((item) => item.id !== record.id) }
          : zone,
      ),
    );
    toast.success(`Record ${record.type} (${record.name}) dihapus.`);
  }

  function handleSyncDns() {
    if (!activeZone) return;
    // TODO backend: POST /api/panel/dns/:domain/sync
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      toast.success(`Zona ${activeZone.domain} berhasil disinkronkan ke PowerDNS & Cloudflare.`);
    }, 600);
  }

  async function handleCopy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  }

  if (!activeZone) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="DNS Zone Editor"
        desc="Kelola record A, CNAME, MX, dan TXT melalui PowerDNS & Cloudflare NAT, lengkap dengan panduan Nameserver CloudNova."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              onValueChange={(value) => value && setSelectedDomain(value)}
              value={activeZone.domain}
            >
              <SelectTrigger aria-label="Pilih zona domain" className="w-48 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {zones.map((zone) => (
                  <SelectItem key={zone.domain} value={zone.domain}>
                    {zone.domain}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Btn onClick={handleSyncDns} variant="outline">
              <RefreshCw
                aria-hidden="true"
                className={cn("h-4 w-4", isSyncing && "animate-spin")}
              />
              Sync DNS
            </Btn>
            <Btn
              onClick={() => {
                setEditingRecord(undefined);
                setIsDialogOpen(true);
              }}
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Tambah Record
            </Btn>
          </div>
        }
      />

      <DnsNameserverCard onCopy={handleCopy} zone={activeZone} />

      <Card>
        <CardHeader
          title={`DNS Records — ${activeZone.domain}`}
          desc={`${visibleRecords.length} dari ${activeZone.records.length} record`}
        />
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <label className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <Input
              aria-label="Cari DNS record"
              className="h-10 pl-9"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari host, IP, atau konten record…"
              type="search"
              value={search}
            />
          </label>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {FILTER_TYPES.map((item) => {
              const isActive = typeFilter === item;
              return (
                <button
                  key={item}
                  aria-selected={isActive}
                  className={cn(
                    "rounded-full border px-3 py-1.5 font-mono text-xs font-semibold transition-colors",
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )}
                  onClick={() => setTypeFilter(item)}
                  role="tab"
                  type="button"
                >
                  {item === "ALL" ? "Semua" : item}
                </button>
              );
            })}
          </div>
        </div>
        <DnsRecordTable
          domain={activeZone.domain}
          onCopy={handleCopy}
          onDelete={handleDeleteRecord}
          onEdit={(record) => {
            setEditingRecord(record);
            setIsDialogOpen(true);
          }}
          records={visibleRecords}
        />
      </Card>

      <DnsRecordDialog
        defaultIp={activeZone.serverIp}
        domain={activeZone.domain}
        initialRecord={editingRecord}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingRecord(undefined);
        }}
        onSave={handleSaveRecord}
        open={isDialogOpen}
      />
    </div>
  );
}
