import type { PanelEmailAccount } from "@/types";

export const EMAIL_DOMAIN = "mygram.my.id";

export const INITIAL_EMAIL_ACCOUNTS: PanelEmailAccount[] = [
  {
    id: "eml-1",
    email: "admin@mygram.my.id",
    roleLabel: "Webmaster Utama",
    status: "active",
    usedMb: 340,
    quotaGb: 2,
  },
  {
    id: "eml-2",
    email: "support@mygram.my.id",
    roleLabel: "Antrean Helpdesk",
    status: "active",
    usedMb: 890,
    quotaGb: 5,
  },
  {
    id: "eml-3",
    email: "billing@mygram.my.id",
    roleLabel: "Tagihan & Langganan",
    status: "active",
    usedMb: 112,
    quotaGb: 1,
  },
];

export function formatEmailUsedMb(mb: number): string {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2).replace(".", ",")} GB`;
  }
  return `${mb.toLocaleString("id-ID")} MB`;
}
