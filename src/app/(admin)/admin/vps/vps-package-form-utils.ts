import type { AdminVpsPackage } from "@/types";
import type { VpsPackageFormState, VpsPackageFormValues } from "./vps-package-form-types";

const DEFAULT_FORM: Omit<VpsPackageFormState, "code"> = {
  name: "RDP Elite Pro",
  priceMonthly: "225000",
  slotLimit: "5",
  vcpu: "6",
  ramGb: "16",
  storageGb: "120",
  bandwidth: "1 Gbps",
  operatingSystem: "Windows Server 2022 Datacenter",
  location: "Jakarta, ID",
  publicIpAllocation: "ipv4-dedicated",
  catalogBadge: "",
  isPopular: false,
  isActive: true,
  customerNote:
    "Cocok untuk bot trading MT4/MT5 24 jam nonstop, automated scraping, dan streaming software.",
};

export function getVpsPackageFormState(
  hostingPackage: AdminVpsPackage | undefined,
  defaultCode: string,
): VpsPackageFormState {
  if (!hostingPackage) return { ...DEFAULT_FORM, code: defaultCode };

  return {
    name: hostingPackage.name,
    code: hostingPackage.code,
    priceMonthly: String(hostingPackage.priceMonthly),
    slotLimit: String(hostingPackage.slotLimit),
    vcpu: String(hostingPackage.vcpu),
    ramGb: String(hostingPackage.ramGb),
    storageGb: String(hostingPackage.storageGb),
    bandwidth: hostingPackage.bandwidth,
    operatingSystem: hostingPackage.operatingSystem,
    location: hostingPackage.location,
    publicIpAllocation: hostingPackage.publicIpAllocation,
    catalogBadge: hostingPackage.catalogBadge,
    isPopular: hostingPackage.isPopular,
    isActive: hostingPackage.isActive,
    customerNote: hostingPackage.customerNote,
  };
}

export function validateVpsPackageForm({
  values,
  existingCodes,
  currentCode,
  activeVpsCount,
}: {
  values: VpsPackageFormState;
  existingCodes: string[];
  currentCode?: string;
  activeVpsCount: number;
}) {
  const normalizedCode = values.code.trim().toLocaleUpperCase("id-ID");
  const codeError =
    normalizedCode &&
    existingCodes.some(
      (code) => code !== currentCode && code.toLocaleUpperCase("id-ID") === normalizedCode,
    )
      ? "Kode paket sudah digunakan."
      : undefined;
  const minimumSlotLimit = Math.max(1, activeVpsCount);
  const isFormReady =
    values.name.trim().length > 0 &&
    normalizedCode.length > 0 &&
    !codeError &&
    values.priceMonthly.trim().length > 0 &&
    Number.isInteger(Number(values.priceMonthly)) &&
    Number(values.priceMonthly) >= 0 &&
    Number.isInteger(Number(values.slotLimit)) &&
    Number(values.slotLimit) >= minimumSlotLimit &&
    Number.isInteger(Number(values.vcpu)) &&
    Number(values.vcpu) > 0 &&
    Number.isInteger(Number(values.ramGb)) &&
    Number(values.ramGb) > 0 &&
    Number.isInteger(Number(values.storageGb)) &&
    Number(values.storageGb) >= 10;

  return { codeError, isFormReady, minimumSlotLimit };
}

export function toVpsPackageFormValues(values: VpsPackageFormState): VpsPackageFormValues {
  return {
    name: values.name.trim(),
    code: values.code.trim(),
    priceMonthly: Number(values.priceMonthly),
    slotLimit: Number(values.slotLimit),
    vcpu: Number(values.vcpu),
    ramGb: Number(values.ramGb),
    storageGb: Number(values.storageGb),
    bandwidth: values.bandwidth,
    operatingSystem: values.operatingSystem,
    location: values.location,
    publicIpAllocation: values.publicIpAllocation,
    catalogBadge: values.catalogBadge.trim(),
    customerNote: values.customerNote.trim(),
    isActive: values.isActive,
    isPopular: values.isPopular,
  };
}
