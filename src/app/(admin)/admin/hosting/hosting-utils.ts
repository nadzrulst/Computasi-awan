import type {
  AdminHostingAccount,
  AdminHostingAccountStatus,
  AdminHostingPackageTier,
} from "@/types";

export type HostingStatusFilter = "all" | AdminHostingAccountStatus;

export const HOSTING_STATUS_LABELS: Record<AdminHostingAccountStatus, string> = {
  active: "Aktif",
  suspended: "Ditangguhkan",
  expired: "Kedaluwarsa",
};

export const HOSTING_FILTER_LABELS: Record<HostingStatusFilter, string> = {
  all: "Semua status",
  active: "Aktif",
  suspended: "Ditangguhkan",
  expired: "Kedaluwarsa",
};

export const HOSTING_PACKAGE_QUOTAS: Record<
  AdminHostingPackageTier,
  { diskGb: number; bandwidthGb: number | null }
> = {
  Starter: { diskGb: 2, bandwidthGb: 100 },
  Bisnis: { diskGb: 10, bandwidthGb: null },
  Pro: { diskGb: 30, bandwidthGb: null },
};

export const HOSTING_PACKAGE_PRICES: Record<AdminHostingPackageTier, number> = {
  Starter: 15000,
  Bisnis: 35000,
  Pro: 65000,
};

export const HOSTING_EXTEND_PRESETS = [1, 3, 6, 12] as const;

export const HOSTING_PERIOD_LABELS: Record<string, string> = {
  "1": "1 bulan",
  "3": "3 bulan",
  "6": "6 bulan",
  "12": "12 bulan",
};

export const HOSTING_SUSPEND_REASONS = [
  { value: "overdue", label: "Keterlambatan Pembayaran (Jatuh Tempo)" },
  { value: "resource_abuse", label: "Pelanggaran Kebijakan Resource / CPU Overuse" },
  { value: "malware", label: "Dugaan Malware / Aktivitas Mencurigakan" },
  { value: "customer_request", label: "Permintaan Pelanggan Sendiri" },
] as const;

export type HostingSuspendReason = (typeof HOSTING_SUSPEND_REASONS)[number]["value"];

const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!#";

export function getDaysUntilDue(dueAt: string, referenceDate: string) {
  const dueMs = new Date(`${dueAt}T00:00:00`).getTime();
  const refMs = new Date(`${referenceDate}T00:00:00`).getTime();
  return Math.round((dueMs - refMs) / 86_400_000);
}

export function getHostingAccountStatus(
  account: AdminHostingAccount,
  referenceDate: string,
): AdminHostingAccountStatus {
  if (getDaysUntilDue(account.dueAt, referenceDate) < 0) return "expired";
  return account.isActive ? "active" : "suspended";
}

export function getUsagePercent(used: number, limit: number | null) {
  if (limit === null || limit <= 0) return null;
  return Math.min(100, Math.round((used / limit) * 100));
}

export function generateHostingPassword(length = 12) {
  let password = "";
  for (let index = 0; index < length; index += 1) {
    password += PASSWORD_ALPHABET[Math.floor(Math.random() * PASSWORD_ALPHABET.length)];
  }
  return password;
}

export function deriveHostingUsername(domain: string, existingUsernames: string[]) {
  const base = (domain.split(".")[0] ?? "user").replace(/[^a-z0-9]/g, "").slice(0, 8) || "user";
  let candidate = base;
  let counter = 1;
  while (existingUsernames.includes(candidate)) {
    candidate = `${base.slice(0, 7)}${counter}`;
    counter += 1;
  }
  return candidate;
}

export function addMonthsToDate(isoDate: string, months: number) {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}
