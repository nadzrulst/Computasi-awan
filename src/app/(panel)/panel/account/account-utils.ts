import type { AccountPasswordStrength, AccountSelectOption, AccountSettingsData } from "@/types";

export const ACCOUNT_LANGUAGE_OPTIONS: AccountSelectOption[] = [
  { value: "id-ID", label: "Bahasa Indonesia" },
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "es-ES", label: "Español" },
  { value: "de-DE", label: "Deutsch" },
  { value: "fr-FR", label: "Français" },
];

export const ACCOUNT_TIMEZONE_OPTIONS: AccountSelectOption[] = [
  { value: "Asia/Jakarta", label: "Asia/Jakarta (WIB, UTC+7)" },
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT, UTC+8)" },
  { value: "America/New_York", label: "America/New_York (EST)" },
  { value: "Europe/London", label: "Europe/London (GMT)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (JST)" },
];

export const INITIAL_ACCOUNT_SETTINGS: AccountSettingsData = {
  profile: {
    username: "demo_user",
    accountCode: "#ACC-84920",
    planName: "Starter Cloud Hosting Plan",
    roleLabel: "Admin Utama Organisasi",
    memberSince: "Maret 2023",
    primaryEmail: "demo_user@ccapal-demo.com",
    primaryEmailVerified: true,
    recoveryEmail: "backup@ccapal-demo.com",
    language: "id-ID",
    timezone: "Asia/Jakarta",
    lastSyncedLabel: "14 menit lalu",
  },
  twoFactor: {
    enabled: true,
    methodLabel: "Aplikasi Autentikator",
    verifiedAt: "Terverifikasi 12 Okt 2024",
    secretKey: "JBSW Y3DP EHPK 3PXP",
    recoveryCodes: [
      "KB7X-92ML-4QPA",
      "R3ZT-88WN-6YVD",
      "M5CK-21HJ-9BFE",
      "P8VN-64RT-3XLS",
      "W2QG-75DK-8NMC",
      "T9HY-30LP-5ZJR",
    ],
  },
  sessions: [
    {
      id: "sess-1",
      deviceLabel: "Sesi Aktif Saat Ini",
      browserOs: "Chrome di macOS",
      ipAddress: "103.145.22.88",
      isCurrent: true,
      status: "aktif",
    },
  ],
};

export function evaluatePasswordStrength(password: string): AccountPasswordStrength {
  if (password.length === 0) {
    return { level: "empty", label: "Kosong", score: 0 };
  }
  if (password.length < 6) {
    return { level: "weak", label: "Lemah", score: 1 };
  }
  if (password.length < 10) {
    return { level: "medium", label: "Sedang", score: 2 };
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  if (password.length >= 12 && hasUpper && hasNumber && hasSymbol) {
    return { level: "strong", label: "Sangat Kuat", score: 4 };
  }
  return { level: "strong", label: "Kuat", score: 3 };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
