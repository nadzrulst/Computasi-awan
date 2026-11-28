import { PackageFormField, PackageFormSection } from "./hosting-package-form-controls";
import type { PackageFormState, UpdatePackageFormValue } from "./hosting-package-form-types";
import { Switch } from "@/components/ui/switch";

export function HostingPackageOptionsFields({
  values,
  updateValue,
}: {
  values: PackageFormState;
  updateValue: UpdatePackageFormValue;
}) {
  return (
    <PackageFormSection title="Keterangan & Visibilitas">
      <PackageFormField className="sm:col-span-2" label="Deskripsi Singkat Paket">
        <textarea
          className="min-h-20 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          onChange={(event) => updateValue("description", event.target.value)}
          placeholder="Jelaskan target pengguna paket ini..."
          value={values.description}
        />
      </PackageFormField>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">Badge “Terlaris”</p>
          <p className="text-xs text-slate-500">
            Sematkan lencana khusus agar paket ini ditonjolkan pada kartu harga.
          </p>
        </div>
        <Switch
          aria-label="Tampilkan badge Terlaris"
          checked={values.isPopular}
          onCheckedChange={(checked) => updateValue("isPopular", checked)}
        />
      </div>
    </PackageFormSection>
  );
}
