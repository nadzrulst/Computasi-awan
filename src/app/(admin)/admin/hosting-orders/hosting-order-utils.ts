import { CLOUDNOVA_DEFAULT_SERVER } from "@/lib/whatsapp";
import type {
  AdminHostingOrder,
  AdminHostingOrderStatus,
  AdminHostingPackageTier,
  WaHostingAccountInfo,
} from "@/types";

export type HostingOrderFilter = "all" | AdminHostingOrderStatus;

export const HOSTING_ORDER_STATUS_LABELS: Record<AdminHostingOrderStatus, string> = {
  waiting_payment: "Menunggu",
  waiting_provision: "Diproses",
  active: "Aktif",
  cancelled: "Dibatalkan",
};

export const HOSTING_ORDER_STATUS_BADGE_TEXT: Record<AdminHostingOrderStatus, string> = {
  waiting_payment: "Menunggu Bukti WA",
  waiting_provision: "Siap Provision",
  active: "Aktif",
  cancelled: "Dibatalkan",
};

export const HOSTING_ORDER_FILTER_TABS: ReadonlyArray<{
  value: HostingOrderFilter;
  label: string;
}> = [
  { value: "all", label: "Semua" },
  { value: "waiting_payment", label: "Menunggu Bukti WA" },
  { value: "waiting_provision", label: "Siap Provision" },
  { value: "active", label: "Aktif" },
  { value: "cancelled", label: "Dibatalkan" },
];

export const HOSTING_ORDER_PRICES: Record<AdminHostingPackageTier, number> = {
  Starter: 15000,
  Bisnis: 35000,
  Pro: 65000,
};

export const HOSTING_ORDER_QUOTA_LABELS: Record<AdminHostingPackageTier, string> = {
  Starter: "2 GB NVMe",
  Bisnis: "10 GB NVMe",
  Pro: "30 GB NVMe",
};

export const HOSTING_PROVISION_STEPS = [
  "Buat direktori & izin /users/<username>/public_html",
  "Buat database & user MariaDB terisolasi",
  "Tambah akun FTP di Pure-FTPd",
  "Render vhost OpenLiteSpeed + reload service",
  "Buat DNS zone PowerDNS + sinkronisasi Cloudflare NAT",
  "Terbitkan sertifikat SSL otomatis (acme.sh)",
] as const;

export const HOSTING_CANCEL_REASONS = [
  { value: "no_wa_proof", label: "Belum mengirim bukti transfer WA lebih dari 24 jam" },
  { value: "invalid_proof", label: "Bukti transfer tidak sesuai / belum masuk mutasi" },
  { value: "customer_request", label: "Permintaan pembatalan dari pelanggan via WA" },
  { value: "duplicate_order", label: "Pesanan ganda / salah pilih paket" },
] as const;

export type HostingCancelReason = (typeof HOSTING_CANCEL_REASONS)[number]["value"];

export function generateHostingOrderCode(referenceDate: string, sequence: number): string {
  const compactDate = referenceDate.replace(/-/g, "");
  return `ORD-${compactDate}-SH${String(sequence).padStart(3, "0")}`;
}

export function generatePanelUsername(sequence: number): string {
  const suffix = String(369500 + sequence * 17).slice(0, 6);
  return `cn_${suffix}`;
}

export function addMonthsIso(isoDate: string, months: number): string {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

export function orderToWaAccountInfo(order: AdminHostingOrder): WaHostingAccountInfo {
  const username = order.panelUsername ?? "cn_369522";
  return {
    domain: order.domain,
    serverIp: order.serverIp ?? CLOUDNOVA_DEFAULT_SERVER.serverIp,
    username,
    password: order.panelPassword ?? "-",
    homeRoot: order.homeRoot ?? `/users/${username}/public_html`,
    quotaLabel: order.quotaLabel ?? HOSTING_ORDER_QUOTA_LABELS[order.packageName],
    nameserver1: order.nameserver1 ?? CLOUDNOVA_DEFAULT_SERVER.nameserver1,
    nameserver2: order.nameserver2 ?? CLOUDNOVA_DEFAULT_SERVER.nameserver2,
    contactEmail: order.customerEmail,
    packageName: order.packageName,
    panelUrl: order.panelUrl ?? CLOUDNOVA_DEFAULT_SERVER.panelUrl,
    clientAreaUrl: order.clientAreaUrl ?? CLOUDNOVA_DEFAULT_SERVER.clientAreaUrl,
    clientAreaEmail: order.customerEmail,
    clientAreaPassword: order.clientAreaPassword,
    customerName: order.customerName,
    customerWhatsapp: order.customerWhatsapp,
  };
}
