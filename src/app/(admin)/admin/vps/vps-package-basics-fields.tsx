import { Input } from "@/components/ui/input";
import { VpsPackageFormField } from "./vps-package-form-field";
import type { VpsPackageFormState, UpdateVpsFormValue } from "./vps-package-form-types";

export function VpsPackageBasicsFields({
  values,
  updateValue,
  minimumSlotLimit,
}: {
  values: VpsPackageFormState;
  updateValue: UpdateVpsFormValue;
  minimumSlotLimit: number;
}) {
  return (
    <>
      <VpsPackageFormField
        hint="Nama paket yang ditampilkan ke calon pembeli"
        label="Nama Paket VPS"
        required
      >
        <Input
          aria-label="Nama paket"
          autoFocus
          onChange={(event) => updateValue("name", event.target.value)}
          placeholder="Contoh: RDP Ultra, RDP Dedicated"
          required
          value={values.name}
        />
      </VpsPackageFormField>
      <VpsPackageFormField label="Harga Sewa / Bulan" required>
        <div className="flex">
          <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
            Rp
          </span>
          <Input
            aria-label="Harga per bulan"
            className="rounded-none"
            min="0"
            onChange={(event) => updateValue("priceMonthly", event.target.value)}
            required
            type="number"
            value={values.priceMonthly}
          />
          <span className="inline-flex items-center rounded-r-md border border-l-0 border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-500">
            / bln
          </span>
        </div>
      </VpsPackageFormField>
      <VpsPackageFormField
        hint="Batas maksimal pesanan aktif di node hypervisor ini"
        label="Kuota Slot Instance"
        required
      >
        <div className="flex">
          <Input
            aria-label="Kuota slot server"
            className="rounded-r-none"
            min={minimumSlotLimit}
            onChange={(event) => updateValue("slotLimit", event.target.value)}
            required
            type="number"
            value={values.slotLimit}
          />
          <span className="inline-flex items-center rounded-r-md border border-l-0 border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-500">
            Slot Server
          </span>
        </div>
      </VpsPackageFormField>
    </>
  );
}
