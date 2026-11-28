"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  RefreshCw,
  Shield,
  Lock,
  Terminal,
  ArrowRight,
  Info,
  Flame,
  Link2Off,
  FolderLock,
  Plus,
  X,
  ChevronRight,
} from "lucide-react";
import { Btn } from "@/components/ui";
import { Switch } from "@/components/ui/switch";
import type { SecurityFirewallRule, SecurityPageData } from "@/types";
import { formatBlockedCount } from "./security-utils";

// ─── AutoSSL Button ───────────────────────────────────────────────────────────

function AutoSslButton() {
  const [state, setState] = useState<"idle" | "running" | "done">("idle");

  function handleClick() {
    if (state !== "idle") return;
    setState("running");
    setTimeout(() => {
      setState("done");
      setTimeout(() => setState("idle"), 3000);
    }, 1600);
  }

  return (
    <button
      type="button"
      disabled={state === "running"}
      onClick={handleClick}
      className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {state === "running" ? (
        <RefreshCw className="h-4 w-4 animate-spin" />
      ) : state === "done" ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <RefreshCw className="h-4 w-4" />
      )}
      <span>
        {state === "running"
          ? "Memverifikasi Domain..."
          : state === "done"
            ? "Sertifikat Terkini"
            : "Jalankan AutoSSL Check"}
      </span>
    </button>
  );
}

// ─── SSL/TLS Card ─────────────────────────────────────────────────────────────

function SslCard({ data }: { data: SecurityPageData }) {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Status SSL/TLS</h2>
              <span className="text-xs text-slate-500">Active wildcard SNI host routing</span>
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <span className="inline-block h-2 w-2 animate-ping rounded-full bg-emerald-500" />
            Semua {data.sslDomains.length} Domain Aman
          </span>
        </div>

        {/* Certificate telemetry */}
        <div className="flex flex-col gap-2.5 rounded-lg bg-slate-50 p-3.5">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Lock className="h-3.5 w-3.5" />
              Certificate Authority
            </span>
            <span className="text-xs font-medium text-slate-800">{data.certAuthority}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <RefreshCw className="h-3.5 w-3.5" />
              Auto-Renewal
            </span>
            <span className="flex items-center gap-1 text-xs font-medium text-slate-800">
              <span>Renew {data.renewalDate}</span>
              <span className="font-bold text-emerald-700">
                (Dalam {data.renewalDaysLeft} hari)
              </span>
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Lock className="h-3.5 w-3.5" />
              Cipher Suite
            </span>
            <code className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-800">
              {data.cipherSuite}
            </code>
          </div>
        </div>

        {/* Domain pills */}
        <div>
          <span className="mb-2 block text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Endpoint Aman
          </span>
          <div className="flex flex-wrap gap-1.5">
            {data.sslDomains.map((d) => (
              <span
                key={d.host}
                className="flex items-center gap-1 rounded bg-slate-100 px-2 py-1 font-mono text-xs text-slate-800"
              >
                <Lock className="h-3 w-3 text-emerald-600" />
                {d.host}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action */}
      <div className="mt-4 pt-4">
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100"
        >
          <Lock className="h-4 w-4" />
          <span>Kelola Sertifikat SSL</span>
        </button>
      </div>
    </div>
  );
}

// ─── IP Blocker ───────────────────────────────────────────────────────────────

function IpBlocker() {
  const [blocked, setBlocked] = useState<string[]>([]);
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;
    if (!blocked.includes(val)) {
      setBlocked((prev) => [...prev, val]);
    }
    setInputVal("");
    inputRef.current?.focus();
  }

  function handleRemove(ip: string) {
    setBlocked((prev) => prev.filter((b) => b !== ip));
  }

  return (
    <div className="flex flex-col">
      <label htmlFor="ip-address-input" className="text-sm font-semibold text-slate-800">
        Blokir Alamat IP
      </label>
      <p className="mb-2.5 text-xs text-slate-500">
        Cegah alamat IP atau subnet berbahaya mengakses situs Anda.
      </p>
      <form onSubmit={handleAdd} className="flex items-stretch shadow-sm">
        <input
          ref={inputRef}
          id="ip-address-input"
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="mis. 192.168.1.1 atau 10.0.0.0/24"
          className="min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          className="flex shrink-0 cursor-pointer items-center gap-1 rounded-r-lg bg-slate-800 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-black"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah</span>
        </button>
      </form>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
        <span>{formatBlockedCount(blocked.length)}</span>
        <button
          type="button"
          className="cursor-pointer text-xs font-semibold text-slate-500 transition-colors hover:text-slate-800"
        >
          Ekspor Denylist (.htaccess)
        </button>
      </div>
      {blocked.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {blocked.map((ip) => (
            <span
              key={ip}
              className="flex items-center gap-1.5 rounded bg-red-50 px-2 py-0.5 font-mono text-xs text-red-800"
            >
              {ip}
              <button
                type="button"
                onClick={() => handleRemove(ip)}
                className="cursor-pointer font-bold opacity-70 transition-opacity hover:opacity-100"
                aria-label={`Hapus ${ip}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SSH + IP Card ────────────────────────────────────────────────────────────

function SshIpCard({ data }: { data: SecurityPageData }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4">
        {/* SSH top section */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Terminal className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-800">SSH Access</h2>
                <span className="text-xs text-slate-500">
                  Secure Shell public key infrastructure
                </span>
              </div>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              Aktif (Port {data.sshPort})
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between pl-1">
            <span className="text-xs text-slate-500">
              {data.sshKeyCount} kunci RSA terkonfigurasi
            </span>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-800"
            >
              <span>Kelola SSH Keys</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="h-px w-full bg-slate-100" />

        {/* IP Blocker */}
        <IpBlocker />
      </div>

      <div className="pt-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Info className="h-3.5 w-3.5 text-blue-500" />
          <span>Notasi CIDR didukung untuk subnet range filtering</span>
        </div>
      </div>
    </div>
  );
}

// ─── Firewall Rule Row ────────────────────────────────────────────────────────

function FirewallRuleIcon({ id }: { id: string }) {
  if (id === "modsec") return <Flame className="h-4.5 w-4.5" />;
  if (id === "hotlink") return <Link2Off className="h-4.5 w-4.5" />;
  return <FolderLock className="h-4.5 w-4.5" />;
}

function FirewallRow({
  rule,
  enabled,
  onToggle,
}: {
  rule: SecurityFirewallRule;
  enabled: boolean;
  onToggle: (id: string, val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex max-w-[85%] items-start gap-3.5">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <FirewallRuleIcon id={rule.id} />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-800">{rule.label}</span>
            {rule.badgeVariant === "emerald" ? (
              <span className="rounded-full bg-emerald-50 px-2 text-xs font-semibold text-emerald-800">
                {rule.badge}
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-600">
                {rule.badge}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {rule.id === "privacy" ? (
              <>
                Wajibkan autentikasi HTTP Basic sebelum menyajikan direktori sensitif seperti{" "}
                <code className="rounded bg-slate-100 px-1 font-mono text-xs text-slate-700">
                  /admin
                </code>{" "}
                atau{" "}
                <code className="rounded bg-slate-100 px-1 font-mono text-xs text-slate-700">
                  /backup
                </code>
                .
              </>
            ) : (
              rule.description
            )}
          </p>
        </div>
      </div>
      <Switch
        checked={enabled}
        onCheckedChange={(val) => onToggle(rule.id, val)}
        className="data-checked:bg-blue-600"
      />
    </div>
  );
}

// ─── Firewall Card ────────────────────────────────────────────────────────────

function FirewallCard({ rules }: { rules: SecurityFirewallRule[] }) {
  const [states, setStates] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(rules.map((r) => [r.id, r.defaultEnabled])),
  );

  function handleToggle(id: string, val: boolean) {
    setStates((prev) => ({ ...prev, [id]: val }));
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-sm font-semibold text-slate-800">
            ModSecurity &amp; Aturan Firewall
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
            WAF Core Ruleset 3.3
          </span>
        </div>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-1 self-start text-xs font-medium text-blue-600 transition-colors hover:text-blue-800 sm:self-center"
        >
          <span>Konfigurasi Rules</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col divide-y divide-slate-100">
        {rules.map((rule) => (
          <FirewallRow
            key={rule.id}
            rule={rule}
            enabled={states[rule.id] ?? rule.defaultEnabled}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Callout Banner ───────────────────────────────────────────────────────────

function AuditCallout() {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl bg-blue-50 p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        <Shield className="h-5 w-5 shrink-0 text-blue-600" />
        <p className="text-sm leading-relaxed text-blue-900">
          <strong className="font-semibold">Enkripsi TLS 1.3 otomatis aktif</strong> di semua
          virtual host. Sertifikat diverifikasi secara kriptografis setiap 24 jam via tantangan ACME
          HTTP-01 dan DNS-01 Let&apos;s Encrypt.
        </p>
      </div>
      <button
        type="button"
        className="flex shrink-0 cursor-pointer items-center gap-1 self-end text-xs font-semibold text-blue-700 transition-colors hover:text-blue-900 sm:self-center"
      >
        <span>Lihat SSL Logs</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

// ─── Main Content ─────────────────────────────────────────────────────────────

export function SecurityContent({ data }: { data: SecurityPageData }) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  return (
    <div className="flex w-full max-w-5xl flex-col gap-6">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Security</h1>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold tracking-wider text-slate-600 uppercase">
              Level 3
            </span>
            <span className="hidden items-center gap-2 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 sm:flex">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              ACME Daemon {data.acmeDaemonVersion} Online
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            Konfigurasi sertifikat SSL/TLS, SSH keys, IP blacklist, dan firewall defense.
          </p>
        </div>
        <div className="self-start sm:self-center">
          <AutoSslButton />
        </div>
      </div>

      {/* 2-col grid: SSL card + SSH/IP card */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SslCard data={data} />
        <SshIpCard data={data} />
      </div>

      {/* Firewall card */}
      <FirewallCard rules={data.firewallRules} />

      {/* Audit callout */}
      <AuditCallout />

      {/* Toast */}
      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}
