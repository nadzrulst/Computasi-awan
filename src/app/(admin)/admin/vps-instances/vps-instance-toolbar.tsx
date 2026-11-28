import { Search } from "lucide-react";
import { CardHeader } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { VPS_INSTANCE_FILTER_TABS, type VpsInstanceFilter } from "./vps-instance-utils";

export function VpsInstanceToolbar({
  search,
  statusFilter,
  visibleCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
}: {
  search: string;
  statusFilter: VpsInstanceFilter;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: VpsInstanceFilter) => void;
}) {
  return (
    <>
      <CardHeader
        title="Daftar Instance VPS Aktif (LXD & VM)"
        desc={`${visibleCount} dari ${totalCount} instance`}
      />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            aria-label="Cari instance VPS"
            className="h-10 pl-9"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama container, pelanggan, OS, IP, atau port NAT…"
            type="search"
            value={search}
          />
        </label>
        <div
          aria-label="Filter status instance VPS"
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
        >
          {VPS_INSTANCE_FILTER_TABS.map((tab) => {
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
                onClick={() => onStatusFilterChange(tab.value)}
                role="tab"
                type="button"
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
