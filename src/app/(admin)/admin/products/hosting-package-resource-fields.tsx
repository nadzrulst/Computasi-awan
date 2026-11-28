import {
  PackageFormField,
  PackageFormSection,
  PackageUnitInput,
  isBandwidth,
} from "./hosting-package-form-controls";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PackageFormState, UpdatePackageFormValue } from "./hosting-package-form-types";

export function HostingPackageResourceFields({
  values,
  updateValue,
}: {
  values: PackageFormState;
  updateValue: UpdatePackageFormValue;
}) {
  return (
    <PackageFormSection title="Alokasi Resource & Kuota">
      <PackageFormField label="Disk Space (SSD NVMe)">
        <PackageUnitInput
          min="1"
          onChange={(value) => updateValue("diskGb", value)}
          suffix="GB"
          value={values.diskGb}
        />
      </PackageFormField>
      <PackageFormField label="Bandwidth Bulanan">
        <Select
          onValueChange={(value) => {
            if (isBandwidth(value)) updateValue("bandwidth", value);
          }}
          value={values.bandwidth}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10 GB">10 GB</SelectItem>
            <SelectItem value="50 GB">50 GB</SelectItem>
            <SelectItem value="100 GB">100 GB</SelectItem>
            <SelectItem value="250 GB">250 GB</SelectItem>
            <SelectItem value="Unlimited">Unlimited</SelectItem>
          </SelectContent>
        </Select>
      </PackageFormField>
      <PackageFormField label="Jumlah Domain Tambahan">
        <PackageUnitInput
          min="1"
          onChange={(value) => updateValue("domains", value)}
          suffix="Domain"
          value={values.domains}
        />
      </PackageFormField>
      <PackageFormField label="Akun Email Profesional">
        <PackageUnitInput
          min="0"
          onChange={(value) => updateValue("emailAccounts", value)}
          suffix="Akun"
          value={values.emailAccounts}
        />
      </PackageFormField>
      <PackageFormField label="Database MySQL">
        <PackageUnitInput
          min="0"
          onChange={(value) => updateValue("databases", value)}
          suffix="DB"
          value={values.databases}
        />
      </PackageFormField>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
        <div>
          <p className="text-sm font-medium text-slate-700">Status Tampil di Katalog</p>
          <p className="text-xs text-slate-500">
            {values.isActive
              ? "Paket dapat dipesan dan tampil di halaman depan"
              : "Paket disembunyikan dari katalog"}
          </p>
        </div>
        <Switch
          aria-label="Status tampil di katalog"
          checked={values.isActive}
          onCheckedChange={(checked) => updateValue("isActive", checked)}
        />
      </div>
    </PackageFormSection>
  );
}
