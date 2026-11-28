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

export type PackageStatusFilter = "all" | "active" | "inactive";

export function HostingPackageToolbar({
  visibleCount,
  totalCount,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
}: {
  visibleCount: number;
  totalCount: number;
  search: string;
  statusFilter: PackageStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: PackageStatusFilter) => void;
}) {
  return (
    <>
      <CardHeader title="Katalog Paket" desc={`${visibleCount} dari ${totalCount} paket`} />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            aria-label="Cari nama paket"
            className="h-10 pl-9"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama paket..."
            type="search"
            value={search}
          />
        </label>
        <Select
          onValueChange={(value) => {
            if (isStatusFilter(value)) onStatusFilterChange(value);
          }}
          value={statusFilter}
        >
          <SelectTrigger aria-label="Filter status paket" className="h-10 w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="inactive">Nonaktif</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function isStatusFilter(value: string | null): value is PackageStatusFilter {
  return value === "all" || value === "active" || value === "inactive";
}
