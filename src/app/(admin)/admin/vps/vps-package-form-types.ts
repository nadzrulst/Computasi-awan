import type { AdminVpsPackage } from "@/types";

export type VpsPackageFormValues = Omit<AdminVpsPackage, "id" | "activeVpsCount">;

export type VpsBandwidth = AdminVpsPackage["bandwidth"];
export type VpsOperatingSystem = AdminVpsPackage["operatingSystem"];
export type VpsLocation = AdminVpsPackage["location"];

export interface VpsPackageFormState {
  name: string;
  code: string;
  priceMonthly: string;
  slotLimit: string;
  vcpu: string;
  ramGb: string;
  storageGb: string;
  bandwidth: VpsBandwidth;
  operatingSystem: VpsOperatingSystem;
  location: VpsLocation;
  publicIpAllocation: AdminVpsPackage["publicIpAllocation"];
  catalogBadge: string;
  isPopular: boolean;
  isActive: boolean;
  customerNote: string;
}

export type UpdateVpsFormValue = <Key extends keyof VpsPackageFormState>(
  key: Key,
  value: VpsPackageFormState[Key],
) => void;
