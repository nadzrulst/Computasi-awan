import type { AdminCustomer, AdminCustomerStatus } from "@/types";

export type CustomerStatusFilter = "all" | AdminCustomerStatus;

export const CUSTOMER_STATUS_LABELS: Record<AdminCustomerStatus, string> = {
  active: "Aktif",
  suspended: "Ditangguhkan",
};

export const CUSTOMER_FILTER_LABELS: Record<CustomerStatusFilter, string> = {
  all: "Semua status",
  active: "Aktif",
  suspended: "Ditangguhkan",
};

export const CUSTOMER_CREATE_STATUS_OPTION_LABELS: Record<AdminCustomerStatus, string> = {
  active: "Aktif — Langsung dapat memesan dan menerima invoice",
  suspended: "Ditangguhkan — Akun dibatasi sementara",
};

export const CUSTOMER_STATUS_OPTION_LABELS: Record<AdminCustomerStatus, string> = {
  active: "Aktif — Pelanggan dapat login, memesan, dan mengelola server",
  suspended: "Ditangguhkan (Suspended) — Batasi sementara akses portal & layanan",
};

export const VPS_ORDER_STATUS_LABELS: Record<"active" | "pending", string> = {
  active: "Aktif",
  pending: "Pending",
};

const AVATAR_TONES = [
  "bg-emerald-600 text-white",
  "bg-blue-600 text-white",
  "bg-amber-600 text-white",
  "bg-slate-700 text-white",
  "bg-red-600 text-white",
] as const;

export function getCustomerInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function getCustomerAvatarTone(id: number) {
  return AVATAR_TONES[Math.abs(id) % AVATAR_TONES.length];
}

export function getCustomerMonthlySpend(customer: AdminCustomer) {
  const hostingTotal = customer.hostingServices.reduce(
    (total, service) => total + service.monthlyPrice,
    0,
  );
  const activeVpsTotal = customer.vpsOrders
    .filter((order) => order.status === "active")
    .reduce((total, order) => total + order.total, 0);
  return hostingTotal + activeVpsTotal;
}

export function hasCustomerServices(customer: AdminCustomer) {
  return customer.hostingServices.length > 0 || customer.vpsOrders.length > 0;
}

export function getCustomerCode(id: number) {
  return `CUST-${String(id).padStart(3, "0")}`;
}

export function getCustomerServiceCount(customer: AdminCustomer) {
  return customer.hostingServices.length + customer.vpsOrders.length;
}
