"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  Globe,
  Info,
  RefreshCw,
} from "lucide-react";
import { Btn, PageHeader } from "@/components/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MetricsRangeKey } from "@/types";
import { MetricsChart } from "./metrics-chart";
import { MetricsKpis } from "./metrics-kpis";
import {
  buildMetricsCsv,
  getMetricsSnapshot,
  METRICS_DOMAINS,
  METRICS_RANGE_OPTIONS,
} from "./metrics-utils";

export function MetricsContent() {
  const [selectedDomain, setSelectedDomain] = useState<string>(METRICS_DOMAINS[0]);
  const [range, setRange] = useState<MetricsRangeKey>("30d");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const snapshot = getMetricsSnapshot(selectedDomain, range);

  function handleExportCsv() {
    const csv = buildMetricsCsv(snapshot);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `metrik-${snapshot.domain}-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setToastMsg(`Laporan metrik ${snapshot.domain} berhasil diekspor ke CSV.`);
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <PageHeader
        title="Metrik & Trafik"
        desc="Pantau lalu lintas server, penggunaan bandwidth, dan metrik performa permintaan."
        right={
          <div className="flex flex-wrap items-center gap-2">
            {/* Domain Selector */}
            <Select value={selectedDomain} onValueChange={(val) => val && setSelectedDomain(val)}>
              <SelectTrigger className="h-9 bg-white text-xs font-medium text-slate-800">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METRICS_DOMAINS.map((dom) => (
                  <SelectItem key={dom} value={dom}>
                    {dom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Range Selector */}
            <Select value={range} onValueChange={(val) => val && setRange(val as MetricsRangeKey)}>
              <SelectTrigger className="h-9 bg-white text-xs font-medium text-slate-800">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METRICS_RANGE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Refresh */}
            <button
              type="button"
              onClick={() => setToastMsg(`Data telemetri ${snapshot.domain} diperbarui.`)}
              title="Segarkan metrik"
              aria-label="Segarkan data telemetri"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <RefreshCw className="h-4 w-4" />
            </button>

            {/* Export CSV */}
            <Btn onClick={handleExportCsv}>
              <Download className="h-4 w-4" />
              <span>Ekspor CSV</span>
            </Btn>
          </div>
        }
      />

      {/* 4 KPI Summary Cards */}
      <MetricsKpis snapshot={snapshot} />

      {/* Daily Bandwidth & Visitor Chart */}
      <MetricsChart key={`${selectedDomain}-${range}`} points={snapshot.points} />

      {/* Bottom Notice Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3.5 text-xs text-slate-700">
        <div className="flex min-w-0 items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-blue-600" />
          <p className="leading-relaxed">
            Kuota bandwidth direset otomatis setiap tanggal 1 tiap bulan (UTC). Retensi log aktif
            selama 90 hari. Log akses mentah dapat diunduh dalam format standar
            Apache/OpenLiteSpeed.
          </p>
        </div>
        <Link
          href="/panel/logs"
          className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-blue-600 hover:underline"
        >
          <span>Lihat Arsip Log</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Toast */}
      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2.5 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
