import { Search } from "lucide-react";
import { CardHeader } from "@/components/ui";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type VpsStatusFilter = "all" | "active" | "hidden";

const STATUS_FILTER_LABELS: Record<VpsStatusFilter, string> = {
  all: "Semua status",
  active: "Dijual",
  hidden: "Disembunyikan",
};

export function VpsPackageToolbar({
  search,
  statusFilter,
  visibleCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
}: {
  search: string;
  statusFilter: VpsStatusFilter;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: VpsStatusFilter) => void;
}) {
  return (
    <>
      <CardHeader title="Katalog Paket VPS" desc={`${visibleCount} dari ${totalCount} paket`} />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            aria-label="Cari nama paket VPS"
            className="h-10 pl-9"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama paket..."
            type="search"
            value={search}
          />
        </label>
        <Select
          onValueChange={(value) => {
            if (isVpsStatusFilter(value)) onStatusFilterChange(value);
          }}
          value={statusFilter}
        >
          <SelectTrigger aria-label="Filter status paket VPS" className="h-10 w-full sm:w-48">
            <SelectValue>{STATUS_FILTER_LABELS[statusFilter]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            <SelectItem value="active">Dijual</SelectItem>
            <SelectItem value="hidden">Disembunyikan</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function isVpsStatusFilter(value: string | null): value is VpsStatusFilter {
  return value === "all" || value === "active" || value === "hidden";
}
