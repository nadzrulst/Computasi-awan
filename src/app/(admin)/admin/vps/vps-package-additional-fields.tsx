import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { VpsPackageFormField } from "./vps-package-form-field";
import type { VpsPackageFormState, UpdateVpsFormValue } from "./vps-package-form-types";

export function VpsPackageAdditionalFields({
  values,
  updateValue,
}: {
  values: VpsPackageFormState;
  updateValue: UpdateVpsFormValue;
}) {
  return (
    <>
      <VpsPackageFormField className="sm:col-span-2" label="Catatan & Ketentuan untuk Pelanggan">
        <Textarea
          aria-label="Catatan untuk pelanggan"
          className="min-h-20 resize-y bg-white text-slate-800"
          onChange={(event) => updateValue("customerNote", event.target.value)}
          placeholder="Tuliskan catatan peruntukan paket ini..."
          value={values.customerNote}
        />
        <span className="text-xs font-normal text-slate-500">
          Catatan ini akan tampil pada formulir checkout dan email aktivasi pelanggan.
        </span>
      </VpsPackageFormField>
      <VpsPackageFormField label="Badge Katalog" optional>
        <Input
          aria-label="Badge label katalog"
          onChange={(event) => updateValue("catalogBadge", event.target.value)}
          placeholder="Contoh: Hemat, Baru"
          value={values.catalogBadge}
        />
      </VpsPackageFormField>
      <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">Badge “Terlaris”</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Tampilkan penanda paket terlaris di katalog penawaran.
          </p>
        </div>
        <Switch
          aria-label="Tandai paket sebagai terlaris"
          checked={values.isPopular}
          onCheckedChange={(checked) => {
            updateValue("isPopular", checked);
            if (checked && !values.catalogBadge.trim()) updateValue("catalogBadge", "Terlaris");
            if (!checked && values.catalogBadge === "Terlaris") updateValue("catalogBadge", "");
          }}
        />
      </div>
      <div className="sm:col-span-2">
        <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Aktifkan Status Penjualan (Tampilkan ke Publik)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Paket akan muncul di katalog web dan bisa dipesan pelanggan.
            </p>
          </div>
          <Switch
            aria-label="Aktifkan status penjualan"
            checked={values.isActive}
            onCheckedChange={(checked) => updateValue("isActive", checked)}
          />
        </div>
      </div>
    </>
  );
}
