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
import { VOUCHER_FILTER_LABELS, type VoucherStatusFilter } from "./voucher-utils";

export function VoucherToolbar({
  search,
  statusFilter,
  visibleCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
}: {
  search: string;
  statusFilter: VoucherStatusFilter;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: VoucherStatusFilter) => void;
}) {
  return (
    <>
      <CardHeader
        title="Daftar Voucher Diskon"
        desc={`${visibleCount} dari ${totalCount} voucher`}
      />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            aria-label="Cari kode voucher"
            className="h-10 pl-9"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari kode voucher..."
            type="search"
            value={search}
          />
        </label>
        <Select
          onValueChange={(value) => {
            if (isVoucherStatusFilter(value)) onStatusFilterChange(value);
          }}
          value={statusFilter}
        >
          <SelectTrigger aria-label="Filter status voucher" className="h-10 w-full sm:w-52">
            <SelectValue>{VOUCHER_FILTER_LABELS[statusFilter]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            <SelectItem value="active">Berlaku</SelectItem>
            <SelectItem value="exhausted">Kuota habis</SelectItem>
            <SelectItem value="expired">Kedaluwarsa</SelectItem>
            <SelectItem value="inactive">Dinonaktifkan</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function isVoucherStatusFilter(value: string | null): value is VoucherStatusFilter {
  return (
    value === "all" ||
    value === "active" ||
    value === "exhausted" ||
    value === "expired" ||
    value === "inactive"
  );
}
