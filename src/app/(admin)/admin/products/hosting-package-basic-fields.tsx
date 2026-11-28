import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PackageFormField,
  PackageFormSection,
  PackageUnitInput,
  isPhpVersion,
} from "./hosting-package-form-controls";
import type { PackageFormState, UpdatePackageFormValue } from "./hosting-package-form-types";

export function HostingPackageBasicFields({
  values,
  updateValue,
}: {
  values: PackageFormState;
  updateValue: UpdatePackageFormValue;
}) {
  return (
    <PackageFormSection title="Informasi Dasar & Harga">
      <PackageFormField
        hint="Nama yang akan tampil pada tabel perbandingan harga di landing page."
        label="Nama Paket *"
      >
        <Input
          autoFocus
          onChange={(event) => updateValue("name", event.target.value)}
          placeholder="Contoh: Bisnis"
          required
          value={values.name}
        />
      </PackageFormField>
      <PackageFormField label="Harga per Bulan *">
        <PackageUnitInput
          min="0"
          onChange={(value) => updateValue("priceMonthly", value)}
          prefix="Rp"
          step="1000"
          value={values.priceMonthly}
        />
      </PackageFormField>
      <PackageFormField
        hint="Potongan jika pelanggan membayar 12 bulan di muka."
        label="Diskon Tahunan"
      >
        <PackageUnitInput
          max="100"
          min="0"
          onChange={(value) => updateValue("annualDiscountPercent", value)}
          suffix="%"
          value={values.annualDiscountPercent}
        />
      </PackageFormField>
      <PackageFormField label="Versi PHP Default">
        <Select
          onValueChange={(value) => {
            if (isPhpVersion(value)) updateValue("phpVersion", value);
          }}
          value={values.phpVersion}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="8.3">PHP 8.3 (Terbaru & Cepat)</SelectItem>
            <SelectItem value="8.2">PHP 8.2 (Stabil & Kompatibel)</SelectItem>
            <SelectItem value="8.1">PHP 8.1 (Legacy)</SelectItem>
            <SelectItem value="7.4">PHP 7.4 (Legacy)</SelectItem>
          </SelectContent>
        </Select>
      </PackageFormField>
    </PackageFormSection>
  );
}
