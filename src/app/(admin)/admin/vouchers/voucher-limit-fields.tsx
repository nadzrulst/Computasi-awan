import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { UpdateVoucherField, VoucherFormState } from "./voucher-coupon-fields";

export function VoucherLimitFields({
  values,
  minimumQuota,
  isEditing,
  onChange,
}: {
  values: VoucherFormState;
  minimumQuota: number;
  isEditing: boolean;
  onChange: UpdateVoucherField;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="voucher-quota">
          Batas Kuota Pemakaian <span className="text-red-600">*</span>
        </Label>
        <div className="relative">
          <Input
            className="pr-14"
            id="voucher-quota"
            min={minimumQuota}
            onChange={(event) => onChange("usageLimit", event.target.value)}
            type="number"
            value={values.usageLimit}
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-slate-400">
            Kupon
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Otomatis nonaktif jika pemakaian mencapai batas ini.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="voucher-expiry">
          Berlaku Sampai Tanggal <span className="text-red-600">*</span>
        </Label>
        <Input
          id="voucher-expiry"
          onChange={(event) => onChange("expiresAt", event.target.value)}
          type="date"
          value={values.expiresAt}
        />
        <p className="text-xs text-slate-500">
          Promo berakhir pukul 23:59 WIB pada tanggal tersebut.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 sm:col-span-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            {isEditing ? "Status Publikasi Voucher" : "Aktifkan Status Publikasi Sekarang"}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {isEditing
              ? "Aktifkan agar kode voucher dapat diverifikasi dan dipakai oleh pelanggan."
              : "Voucher langsung aktif dan dapat langsung dimasukkan pelanggan pada formulir pemesanan."}
          </p>
        </div>
        <Switch
          aria-label="Aktifkan status publikasi voucher"
          checked={values.isActive}
          onCheckedChange={(checked) => onChange("isActive", checked)}
        />
      </div>
    </div>
  );
}
