import type { AdminSharedHostingPackage } from "@/types";

export type PackageFormValues = Omit<AdminSharedHostingPackage, "id" | "code" | "accountCount">;
export type Bandwidth = AdminSharedHostingPackage["bandwidth"];
export type PhpVersion = AdminSharedHostingPackage["phpVersion"];

export interface PackageFormState {
  name: string;
  priceMonthly: string;
  annualDiscountPercent: string;
  diskGb: string;
  bandwidth: Bandwidth;
  domains: string;
  emailAccounts: string;
  databases: string;
  phpVersion: PhpVersion;
  description: string;
  isActive: boolean;
  isPopular: boolean;
}

export type UpdatePackageFormValue = <Key extends keyof PackageFormState>(
  key: Key,
  value: PackageFormState[Key],
) => void;
