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
import { CUSTOMER_FILTER_LABELS, type CustomerStatusFilter } from "./customer-utils";

export function CustomerToolbar({
  search,
  statusFilter,
  visibleCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
}: {
  search: string;
  statusFilter: CustomerStatusFilter;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: CustomerStatusFilter) => void;
}) {
  return (
    <>
      <CardHeader title="Semua Pelanggan" desc={`${visibleCount} dari ${totalCount} pelanggan`} />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            aria-label="Cari pelanggan"
            className="h-10 pl-9"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama atau email pelanggan..."
            type="search"
            value={search}
          />
        </label>
        <Select
          onValueChange={(value) => {
            if (isCustomerStatusFilter(value)) onStatusFilterChange(value);
          }}
          value={statusFilter}
        >
          <SelectTrigger aria-label="Filter status pelanggan" className="h-10 w-full sm:w-52">
            <SelectValue>{CUSTOMER_FILTER_LABELS[statusFilter]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="suspended">Ditangguhkan</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function isCustomerStatusFilter(value: string | null): value is CustomerStatusFilter {
  return value === "all" || value === "active" || value === "suspended";
}
