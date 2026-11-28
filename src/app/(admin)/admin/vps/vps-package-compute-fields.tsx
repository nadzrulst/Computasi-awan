import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VpsPackageFormField } from "./vps-package-form-field";
import type { VpsPackageFormState, UpdateVpsFormValue } from "./vps-package-form-types";

export function VpsPackageComputeFields({
  values,
  updateValue,
}: {
  values: VpsPackageFormState;
  updateValue: UpdateVpsFormValue;
}) {
  return (
    <>
      <VpsPackageFormField label="Prosesor (vCPU)" required>
        <Select
          onValueChange={(value) => {
            if (isVcpu(value)) updateValue("vcpu", value);
          }}
          value={values.vcpu}
        >
          <SelectTrigger aria-label="Jumlah vCPU" className="w-full">
            <SelectValue>{getVcpuLabel(values.vcpu)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2 vCPU Core</SelectItem>
            <SelectItem value="4">4 vCPU Core</SelectItem>
            <SelectItem value="6">6 vCPU Core</SelectItem>
            <SelectItem value="8">8 vCPU Dedicated Core</SelectItem>
          </SelectContent>
        </Select>
      </VpsPackageFormField>
      <VpsPackageFormField label="Kapasitas RAM" required>
        <div className="flex">
          <Input
            aria-label="Kapasitas RAM"
            className="rounded-r-none"
            min="1"
            onChange={(event) => updateValue("ramGb", event.target.value)}
            required
            type="number"
            value={values.ramGb}
          />
          <span className="inline-flex items-center rounded-r-md border border-l-0 border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-500">
            GB DDR4
          </span>
        </div>
      </VpsPackageFormField>
      <VpsPackageFormField label="Kapasitas Penyimpanan NVMe" required>
        <div className="flex">
          <Input
            aria-label="Kapasitas penyimpanan NVMe"
            className="rounded-r-none"
            min="10"
            onChange={(event) => updateValue("storageGb", event.target.value)}
            required
            type="number"
            value={values.storageGb}
          />
          <span className="inline-flex items-center rounded-r-md border border-l-0 border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-500">
            GB PCIe NVMe
          </span>
        </div>
      </VpsPackageFormField>
    </>
  );
}

function isVcpu(value: string | null): value is VpsPackageFormState["vcpu"] {
  return value === "2" || value === "4" || value === "6" || value === "8";
}

function getVcpuLabel(value: string) {
  return value === "8" ? "8 vCPU Dedicated Core" : `${value} vCPU Core`;
}
