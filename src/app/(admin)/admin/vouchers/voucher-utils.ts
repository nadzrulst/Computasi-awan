import { formatRupiah } from "@/lib/utils";
import type { AdminVoucher, VoucherDiscountType, VoucherScope, VoucherStatus } from "@/types";

export type VoucherStatusFilter = "all" | VoucherStatus;

export const VOUCHER_STATUS_LABELS: Record<VoucherStatus, string> = {
  active: "Berlaku",
  exhausted: "Kuota habis",
  expired: "Kedaluwarsa",
  inactive: "Nonaktif",
};

export const VOUCHER_FILTER_LABELS: Record<VoucherStatusFilter, string> = {
  all: "Semua status",
  active: "Berlaku",
  exhausted: "Kuota habis",
  expired: "Kedaluwarsa",
  inactive: "Dinonaktifkan",
};

export const VOUCHER_SCOPE_LABELS: Record<VoucherScope, string> = {
  all: "Semua layanan",
  shared_hosting: "Shared Hosting",
  vps_rdp: "VPS RDP",
};

export const VOUCHER_DISCOUNT_TYPE_LABELS: Record<VoucherDiscountType, string> = {
  percent: "Persen (%)",
  fixed: "Nominal (Rp)",
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function getVoucherStatus(voucher: AdminVoucher, referenceDate: string): VoucherStatus {
  if (!voucher.isActive) return "inactive";
  if (voucher.expiresAt < referenceDate) return "expired";
  if (voucher.usedCount >= voucher.usageLimit) return "exhausted";
  return "active";
}

export function formatVoucherDiscount(
  voucher: Pick<AdminVoucher, "discountType" | "discountValue">,
) {
  return voucher.discountType === "percent"
    ? `${voucher.discountValue}%`
    : formatRupiah(voucher.discountValue);
}

export function generateVoucherCode(length = 8) {
  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}
