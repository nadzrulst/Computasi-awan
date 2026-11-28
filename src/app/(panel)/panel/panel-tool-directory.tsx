"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Database,
  FolderOpen,
  Globe,
  KeyRound,
  Mail,
  Network,
  Search,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Btn, Card, EmptyState } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { PANEL_DASHBOARD_DEMO, type PanelToolIconKey, type PanelToolItem } from "@/types";

const TOOL_STYLES: Record<PanelToolIconKey, { icon: LucideIcon; tileClass: string }> = {
  files: { icon: FolderOpen, tileClass: "bg-amber-50 text-amber-600" },
  domains: { icon: Globe, tileClass: "bg-blue-50 text-blue-600" },
  databases: { icon: Database, tileClass: "bg-emerald-50 text-emerald-600" },
  subdomains: { icon: Network, tileClass: "bg-blue-50 text-blue-600" },
  ftp: { icon: KeyRound, tileClass: "bg-slate-100 text-slate-600" },
  email: { icon: Mail, tileClass: "bg-slate-100 text-slate-600" },
  metrics: { icon: BarChart3, tileClass: "bg-blue-50 text-blue-600" },
  security: { icon: ShieldCheck, tileClass: "bg-emerald-50 text-emerald-600" },
};

function matchesQuery(tool: PanelToolItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    tool.label.toLowerCase().includes(normalized) ||
    (tool.subtitle?.toLowerCase().includes(normalized) ?? false) ||
    tool.keywords.includes(normalized)
  );
}

function PrimaryToolCard({ tool }: { tool: PanelToolItem }) {
  const style = TOOL_STYLES[tool.icon];
  const Icon = style.icon;

  return (
    <Link href={tool.href} className="block h-full">
      <Card className="flex h-full min-h-[152px] flex-col items-center justify-center p-6 text-center transition hover:border-blue-300 hover:shadow-md">
        <span
          className={cn("flex h-14 w-14 items-center justify-center rounded-xl", style.tileClass)}
        >
          <Icon className="h-7 w-7" />
        </span>
        <span className="mt-3.5 text-base font-semibold text-slate-800">{tool.label}</span>
        {tool.subtitle && (
          <span className="mt-1 text-xs font-normal text-slate-500">{tool.subtitle}</span>
        )}
      </Card>
    </Link>
  );
}

function AdditionalToolCard({ tool }: { tool: PanelToolItem }) {
  const style = TOOL_STYLES[tool.icon];
  const Icon = style.icon;

  return (
    <Link href={tool.href} className="block h-full">
      <Card className="flex h-full min-h-[108px] flex-col items-center justify-center p-4 text-center transition hover:border-blue-300 hover:shadow-md">
        <span
          className={cn("flex h-10 w-10 items-center justify-center rounded-lg", style.tileClass)}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="mt-2.5 text-sm font-medium text-slate-800">{tool.label}</span>
      </Card>
    </Link>
  );
}

export function PanelToolDirectory() {
  const [searchQuery, setSearchQuery] = useState("");

  const tools = PANEL_DASHBOARD_DEMO.tools;
  const filteredTools = useMemo(
    () => tools.filter((tool) => matchesQuery(tool, searchQuery)),
    [tools, searchQuery],
  );

  const primaryTools = filteredTools.filter((tool) => tool.group === "utama");
  const additionalTools = filteredTools.filter((tool) => tool.group === "tambahan");
  const hasMatches = filteredTools.length > 0;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold tracking-tight text-slate-900">Alat</h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            aria-label="Cari alat panel"
            placeholder="Cari alat..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-9 bg-white pl-8"
          />
        </div>
      </div>

      {!hasMatches ? (
        <Card>
          <EmptyState
            icon={Search}
            title={`Tidak ada alat yang cocok dengan "${searchQuery}"`}
            desc="Coba cari File Manager, Domain, Database, Subdomain, FTP, Email, Metrik, atau Security."
            action={
              <Btn variant="outline" onClick={() => setSearchQuery("")}>
                Reset Pencarian
              </Btn>
            }
          />
        </Card>
      ) : (
        <>
          {primaryTools.length > 0 && (
            <section aria-label="Alat utama">
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {primaryTools.map((tool) => (
                  <PrimaryToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}

          {primaryTools.length > 0 && additionalTools.length > 0 && (
            <div className="my-6 border-t border-slate-200" />
          )}

          {additionalTools.length > 0 && (
            <section aria-labelledby="additional-tools-heading">
              <h2
                id="additional-tools-heading"
                className="mb-3 text-sm font-semibold text-slate-700"
              >
                Alat Tambahan
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {additionalTools.map((tool) => (
                  <AdditionalToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
