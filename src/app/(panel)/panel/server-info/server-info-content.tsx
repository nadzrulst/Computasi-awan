"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Copy,
  HardDrive,
  FolderOpen,
  Info,
  MemoryStick,
  RefreshCw,
  Server,
  Terminal,
} from "lucide-react";
import type {
  ServerHostDetail,
  ServerInfoPageData,
  ServerInfoTab,
  ServerPhpDirective,
  ServerResourceMetric,
} from "@/types";
import { SERVER_TAB_OPTIONS } from "./server-info-utils";

// ─── Resource Icon Mapper ─────────────────────────────────────────────────────

function ResourceIcon({ id }: { id: string }) {
  const cls = "h-4 w-4";
  if (id === "cpu") return <Cpu className={cls} />;
  if (id === "ram") return <MemoryStick className={cls} />;
  if (id === "disk") return <HardDrive className={cls} />;
  return <FolderOpen className={cls} />;
}

// ─── Resource Card ────────────────────────────────────────────────────────────

function ResourceCard({ m }: { m: ServerResourceMetric }) {
  return (
    <div className="group relative overflow-hidden rounded-xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              m.id === "cpu"
                ? "bg-amber-50 text-amber-600"
                : m.id === "ram"
                  ? "bg-blue-50 text-blue-600"
                  : m.id === "disk"
                    ? "bg-slate-100 text-slate-600"
                    : "bg-blue-50 text-blue-700"
            }`}
          >
            <ResourceIcon id={m.id} />
          </div>
          <span className="text-sm font-semibold text-slate-800">{m.label}</span>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
          {m.badge}
        </span>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900">{m.value}</span>
        <span className="text-xs text-slate-500">{m.detail}</span>
      </div>

      {/* Gauge bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${m.barColor}`}
          style={{ width: `${m.percent}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        {m.statusVariant === "emerald" ? (
          <span className="flex items-center gap-1 font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {m.statusLabel}
          </span>
        ) : (
          <span className="font-medium text-slate-500">{m.statusLabel}</span>
        )}
        <span className="font-mono text-xs text-slate-500">{m.footnote}</span>
      </div>
    </div>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

function ServerTabs({
  active,
  onChange,
}: {
  active: ServerInfoTab;
  onChange: (tab: ServerInfoTab) => void;
}) {
  return (
    <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 shadow-sm">
      {SERVER_TAB_OPTIONS.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key as ServerInfoTab)}
          className={`flex cursor-pointer items-center gap-1.5 rounded px-4 py-1.5 text-sm font-medium transition-all ${
            active === t.key
              ? "bg-white font-semibold text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {active === t.key && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ─── Copy Button ──────────────────────────────────────────────────────────────

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy"
      className="cursor-pointer p-1 text-slate-400 transition-colors hover:text-blue-600"
    >
      {copied ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

// ─── Host Details Card ────────────────────────────────────────────────────────

function HostDetailsCard({
  details,
  nodeLabel,
  dataCenter,
}: {
  details: ServerHostDetail[];
  nodeLabel: string;
  dataCenter: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm lg:col-span-7">
      <div>
        <div className="mb-2 flex items-center justify-between pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-slate-100 text-slate-500">
              <Server className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-800">
              Host &amp; Infrastructure Details
            </h2>
          </div>
          <code className="rounded bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-500">
            Host Node: {nodeLabel}
          </code>
        </div>

        <div className="flex flex-col gap-1 text-sm">
          {details.map((d, i) => (
            <div
              key={d.label}
              className={`flex items-center justify-between rounded-lg p-3 transition-colors ${
                i % 2 === 0 ? "bg-slate-50 hover:bg-slate-100" : "hover:bg-slate-50"
              }`}
            >
              <span className="font-medium text-slate-500">{d.label}</span>
              <div className="flex items-center gap-2">
                {d.copyable ? (
                  <>
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 shadow-sm">
                      {d.value}
                    </code>
                    <CopyBtn text={d.value} />
                  </>
                ) : (
                  <span className="text-sm font-medium text-slate-800">{d.value}</span>
                )}
                {d.extraBadge && (
                  <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {d.extraBadge}
                  </span>
                )}
                {d.statusDot && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 text-xs text-slate-500">
        <span>Data Center: {dataCenter}</span>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-800"
        >
          View Node Network Graph
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── PHP Runtime Card ─────────────────────────────────────────────────────────

function PhpRuntimeCard({ data }: { data: ServerInfoPageData }) {
  const [phpVer, setPhpVer] = useState(data.phpVersions[0].value);
  const [applying, setApplying] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  function handleApply() {
    setApplying(true);
    setTimeout(() => {
      setApplying(false);
      const chosen = data.phpVersions.find((v) => v.value === phpVer);
      setToastMsg(`PHP ${chosen?.label ?? phpVer} diterapkan`);
    }, 1000);
  }

  return (
    <div className="flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm lg:col-span-5">
      <div>
        <div className="mb-3 flex items-center justify-between pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-amber-50 text-amber-600">
              <Terminal className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-800">PHP Runtime Specs</h2>
          </div>
          <code className="rounded bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-medium text-blue-700">
            {data.phpEngine}
          </code>
        </div>

        {/* PHP version selector */}
        <div className="mb-4 flex flex-col gap-2 rounded-lg bg-slate-50 p-3.5">
          <label htmlFor="php-select" className="text-sm font-medium text-slate-800">
            Switch Active Interpreter
          </label>
          <div className="flex items-center gap-2">
            <select
              id="php-select"
              value={phpVer}
              onChange={(e) => setPhpVer(e.target.value)}
              className="h-9 flex-1 cursor-pointer appearance-none rounded bg-white px-3 text-sm text-slate-800 shadow-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
            >
              {data.phpVersions.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleApply}
              disabled={applying}
              className="flex h-9 cursor-pointer items-center gap-1 rounded bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-70"
            >
              {applying ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>{applying ? "Saving..." : "Apply"}</span>
            </button>
          </div>
        </div>

        {/* Directives */}
        <div className="flex flex-col gap-2">
          {data.phpDirectives.map((d, i) => (
            <DirectiveRow key={d.name} directive={d} striped={i % 2 === 0} />
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 text-xs text-slate-500">
        <span>Loaded Modules: {data.loadedModules} active</span>
        <button
          type="button"
          className="cursor-pointer text-xs font-medium text-blue-600 transition-colors hover:text-blue-800"
        >
          Edit php.ini Directives →
        </button>
      </div>

      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}

function DirectiveRow({ directive, striped }: { directive: ServerPhpDirective; striped: boolean }) {
  return (
    <div
      className={`flex items-center justify-between rounded p-2.5 ${
        striped ? "bg-slate-50" : "hover:bg-slate-50"
      } transition-colors`}
    >
      <code className="font-mono text-xs text-slate-500">{directive.name}</code>
      {directive.isActive ? (
        <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          {directive.value}
        </span>
      ) : (
        <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 shadow-sm">
          {directive.value}
        </code>
      )}
    </div>
  );
}

// ─── Refresh Button ───────────────────────────────────────────────────────────

function RefreshButton() {
  const [spinning, setSpinning] = useState(false);

  function handleRefresh() {
    if (spinning) return;
    setSpinning(true);
    setTimeout(() => setSpinning(false), 500);
  }

  return (
    <button
      type="button"
      onClick={handleRefresh}
      className="flex cursor-pointer items-center gap-1.5 rounded bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50"
    >
      <RefreshCw
        className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-500 ${spinning ? "rotate-180" : ""}`}
      />
      <span>Refresh</span>
    </button>
  );
}

// ─── Advisory Callout ─────────────────────────────────────────────────────────

function AdvisoryCallout() {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl bg-blue-50/60 p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-blue-500 shadow-sm">
          <Info className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-800">
            Virtual Environment Isolation Policy
          </h4>
          <p className="text-xs text-slate-500">
            Hardware limits diatur oleh subsistem CloudLinux LVE. Throttle realtime terjadi secara
            transparan jika CPU sustained load melebihi 100% selama 300s.
          </p>
        </div>
      </div>
      <button
        type="button"
        className="flex shrink-0 cursor-pointer items-center gap-1 self-end rounded bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm transition-colors hover:bg-slate-50 sm:self-auto"
      >
        <span>Upgrade Resource Limits</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ─── Main Content ─────────────────────────────────────────────────────────────

export function ServerInfoContent({ data }: { data: ServerInfoPageData }) {
  const [activeTab, setActiveTab] = useState<ServerInfoTab>("resources");

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 p-6 md:p-8">
      {/* Breadcrumb + status */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-slate-800">Dashboard</span>
          <span className="text-slate-400">/</span>
          <span className="font-medium text-slate-800">Server Information</span>
        </nav>
        <div className="flex items-center gap-2 self-start rounded-full bg-slate-50 px-3 py-1 shadow-sm sm:self-auto">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          <span className="text-xs font-medium tracking-wide text-slate-500">
            {data.clusterLabel}
          </span>
        </div>
      </div>

      {/* Title row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Server Information</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Telemetri sistem realtime, konsumsi resource fisik, dan spesifikasi runtime environment.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-500">
            Node Load Avg: <strong className="text-slate-800">{data.loadAvg}</strong>
          </span>
          <RefreshButton />
        </div>
      </div>

      {/* Tabs */}
      <ServerTabs active={activeTab} onChange={setActiveTab} />

      {/* 4-col resource metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.resources.map((m) => (
          <ResourceCard key={m.id} m={m} />
        ))}
      </div>

      {/* Split details: Host (7) + PHP (5) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <HostDetailsCard
          details={data.hostDetails}
          nodeLabel={data.nodeLabel}
          dataCenter={data.dataCenter}
        />
        <PhpRuntimeCard data={data} />
      </div>

      {/* Advisory callout */}
      <AdvisoryCallout />
    </div>
  );
}
