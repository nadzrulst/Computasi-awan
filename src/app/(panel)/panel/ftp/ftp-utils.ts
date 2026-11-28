import type { PanelFtpAccount } from "@/types";

export const FTP_HOST = "ftp.mygram.my.id";
export const FTP_DOMAIN_SUFFIX = "@mygram.my.id";

export const INITIAL_FTP_ACCOUNTS: PanelFtpAccount[] = [
  {
    id: "ftp-1",
    username: "deploy@mygram.my.id",
    subtitle: "FTP / FTPS Standar",
    directory: "/public_html",
    usedMb: 420,
    quotaMb: 2048,
  },
  {
    id: "ftp-2",
    username: "media@mygram.my.id",
    subtitle: "FTP / FTPS Standar",
    directory: "/public_html/images",
    usedMb: 1126,
    quotaMb: 5000,
  },
  {
    id: "ftp-sys",
    username: "cn_369522",
    subtitle: "Akun pemilik root",
    directory: "/users/cn_369522",
    usedMb: 1454,
    quotaMb: null,
    isSystemAccount: true,
  },
];

export function formatStorageMb(mb: number): string {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2).replace(".", ",")} GB`;
  }
  return `${mb.toLocaleString("id-ID")} MB`;
}

export function generateFtpPassword(length = 16): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function evaluatePasswordStrength(password: string): {
  segments: number;
  label: string;
} {
  if (password.length >= 12 && /[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
    return { segments: 3, label: "Kuat" };
  }
  if (password.length >= 8) {
    return { segments: 2, label: "Sedang" };
  }
  return { segments: 1, label: "Lemah" };
}
