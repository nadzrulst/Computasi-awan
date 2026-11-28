import { formatTanggal } from "@/lib/utils";
import type { AdminVpsOrder, AdminVpsOrderStatus } from "@/types";

export type VpsOrderFilter = "all" | AdminVpsOrderStatus;

export const VPS_ORDER_STATUS_LABELS: Record<AdminVpsOrderStatus, string> = {
  pending: "Pending",
  active: "Active",
  cancelled: "Dibatalkan",
};

export const VPS_ORDER_FILTER_TABS: ReadonlyArray<{ value: VpsOrderFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "cancelled", label: "Dibatalkan" },
];

export const VPS_IP_PRESETS = [
  { label: "Node-JKT01: 103.147.22.45", ip: "103.147.22.45" },
  { label: "Node-JKT02: 103.150.21.80", ip: "103.150.21.80" },
] as const;

export const VPS_SERVER_NODES = [
  "IDC Cyber 1 Jakarta (Tier-3) – Node-VPS-RDP-01",
  "APJII Gedung Cyber Jakarta – Node-VPS-RDP-02",
  "Equinix SG1 Singapore – Node-SG-01",
] as const;

export const VPS_CANCEL_REASONS = [
  { value: "customer_request", label: "Permintaan Pelanggan Sendiri" },
  { value: "hypervisor_full", label: "Stok / Alokasi Node Hypervisor Penuh" },
  { value: "duplicate_order", label: "Duplikasi Transaksi / Salah Order" },
  { value: "node_issue", label: "Kendala Teknis Node Server" },
  { value: "other", label: "Lainnya" },
] as const;

export type VpsCancelReason = (typeof VPS_CANCEL_REASONS)[number]["value"];

const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!#";

export function generateRdpPassword(length = 12) {
  let password = "";
  for (let index = 0; index < length; index += 1) {
    password += PASSWORD_ALPHABET[Math.floor(Math.random() * PASSWORD_ALPHABET.length)];
  }
  return password;
}

export function deriveWindowsUsername(customerName: string) {
  const firstWord = (customerName.trim().split(/\s+/)[0] ?? "user")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return `user_${firstWord || "vps"}`;
}

export function isValidIpv4(ip: string) {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
}

export function addOneMonthToDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setMonth(date.getMonth() + 1);
  return date.toISOString().slice(0, 10);
}

export function buildVpsActivationMessage(order: AdminVpsOrder) {
  const host = `${order.ipAddress ?? "-"}:${order.rdpPort ?? 3389}`;
  const dueText = order.dueAt ? formatTanggal(order.dueAt) : "-";
  return [
    `Halo ${order.customerName}, VPS RDP Anda sudah aktif.`,
    "",
    `IP Server : ${host}`,
    `Username  : ${order.windowsUsername ?? "-"}`,
    `Password  : ${order.windowsPassword ?? "-"}`,
    `Aktif s/d : ${dueText}`,
    "",
    "Silakan sambungkan lewat Remote Desktop Connection. Segera ganti password setelah login pertama. Terima kasih.",
  ].join("\n");
}
