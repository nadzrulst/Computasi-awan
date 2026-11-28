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
import { HOSTING_FILTER_LABELS, type HostingStatusFilter } from "./hosting-utils";

export function HostingToolbar({
  search,
  statusFilter,
  visibleCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
}: {
  search: string;
  statusFilter: HostingStatusFilter;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: HostingStatusFilter) => void;
}) {
  return (
    <>
      <CardHeader
        title="Daftar Akun Shared Hosting"
        desc={`${visibleCount} dari ${totalCount} akun`}
      />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            aria-label="Cari akun shared hosting"
            className="h-10 pl-9"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari domain, username, atau pelanggan..."
            type="search"
            value={search}
          />
        </label>
        <Select
          onValueChange={(value) => {
            if (isHostingStatusFilter(value)) onStatusFilterChange(value);
          }}
          value={statusFilter}
        >
          <SelectTrigger aria-label="Filter status akun hosting" className="h-10 w-full sm:w-52">
            <SelectValue>{HOSTING_FILTER_LABELS[statusFilter]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="suspended">Ditangguhkan</SelectItem>
            <SelectItem value="expired">Kedaluwarsa</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function isHostingStatusFilter(value: string | null): value is HostingStatusFilter {
  return value === "all" || value === "active" || value === "suspended" || value === "expired";
}
