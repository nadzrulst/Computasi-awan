import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatRupiah } from "@/lib/utils";
import type { VoucherDiscountType, VoucherScope } from "@/types";
import {
  generateVoucherCode,
  VOUCHER_DISCOUNT_TYPE_LABELS,
  VOUCHER_SCOPE_LABELS,
} from "./voucher-utils";

export interface VoucherFormState {
  code: string;
  discountType: VoucherDiscountType;
  discountValue: string;
  scope: VoucherScope;
  minOrder: string;
  usageLimit: string;
  expiresAt: string;
  isActive: boolean;
}

export type UpdateVoucherField = <Key extends keyof VoucherFormState>(
  key: Key,
  value: VoucherFormState[Key],
) => void;

const PERCENT_PRESETS = [10, 20, 25, 50] as const;
const FIXED_PRESETS = [10000, 25000, 50000, 100000] as const;

export function VoucherCouponFields({
  values,
  onChange,
}: {
  values: VoucherFormState;
  onChange: UpdateVoucherField;
}) {
  const isPercent = values.discountType === "percent";
  const presets = isPercent ? PERCENT_PRESETS : FIXED_PRESETS;

  function handleTypeChange(nextType: VoucherDiscountType) {
    onChange("discountType", nextType);
    if (nextType === "percent" && Number(values.discountValue) > 100) {
      onChange("discountValue", "25");
    } else if (nextType === "fixed" && Number(values.discountValue) <= 100) {
      onChange("discountValue", "50000");
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="voucher-code">
          Kode Voucher <span className="text-red-600">*</span>
        </Label>
        <div className="flex gap-2">
          <Input
            autoFocus
            className="font-mono font-semibold tracking-wider uppercase"
            id="voucher-code"
            maxLength={20}
            onChange={(event) => onChange("code", event.target.value.toUpperCase())}
            placeholder="CONTOH: PROMOAKHIRTAHUN"
            value={values.code}
          />
          <Button
            onClick={() => onChange("code", generateVoucherCode())}
            title="Hasilkan kode kupon acak"
            type="button"
            variant="outline"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Acak
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          Gunakan kombinasi huruf kapital dan angka tanpa spasi. Pelanggan memasukkan kode ini saat
          checkout.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="voucher-type">
          Jenis Potongan <span className="text-red-600">*</span>
        </Label>
        <Select
          onValueChange={(value) => {
            if (value === "percent" || value === "fixed") handleTypeChange(value);
          }}
          value={values.discountType}
        >
          <SelectTrigger className="w-full" id="voucher-type">
            <SelectValue>{VOUCHER_DISCOUNT_TYPE_LABELS[values.discountType]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="percent">Persen (%)</SelectItem>
            <SelectItem value="fixed">Nominal (Rp)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="voucher-value">
          {isPercent ? "Besar Potongan (%)" : "Besar Potongan (Rp)"}{" "}
          <span className="text-red-600">*</span>
        </Label>
        <div className="relative">
          <Input
            className="pr-12"
            id="voucher-value"
            max={isPercent ? 100 : undefined}
            min={1}
            onChange={(event) => onChange("discountValue", event.target.value)}
            placeholder={isPercent ? "25" : "50000"}
            type="number"
            value={values.discountValue}
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-slate-400">
            {isPercent ? "%" : "IDR"}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {presets.map((preset) => {
            const isSelected = Number(values.discountValue) === preset;
            return (
              <button
                key={preset}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors",
                  isSelected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700",
                )}
                onClick={() => onChange("discountValue", String(preset))}
                type="button"
              >
                {isPercent ? `${preset}%` : formatRupiah(preset)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="voucher-scope">
          Berlaku untuk Layanan <span className="text-red-600">*</span>
        </Label>
        <Select
          onValueChange={(value) => {
            if (value === "all" || value === "shared_hosting" || value === "vps_rdp") {
              onChange("scope", value);
            }
          }}
          value={values.scope}
        >
          <SelectTrigger className="w-full" id="voucher-scope">
            <SelectValue>{VOUCHER_SCOPE_LABELS[values.scope]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua layanan</SelectItem>
            <SelectItem value="shared_hosting">Paket Shared Hosting</SelectItem>
            <SelectItem value="vps_rdp">Paket VPS RDP</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="voucher-min-order">Minimal Transaksi Order</Label>
        <div className="relative">
          <Input
            className="pr-12"
            id="voucher-min-order"
            min={0}
            onChange={(event) => onChange("minOrder", event.target.value)}
            placeholder="0"
            type="number"
            value={values.minOrder}
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-slate-400">
            IDR
          </span>
        </div>
        <p className="text-xs text-slate-500">Isi 0 jika tanpa syarat belanja minimum.</p>
      </div>
    </div>
  );
}
