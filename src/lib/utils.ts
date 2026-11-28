// cn: util bawaan shadcn (package "cn" — clsx + tailwind-merge di dalamnya)
export { cn } from "cn";

// Util format milik project — JANGAN dihapus lagi (dipakai banyak halaman).
export function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatTanggal(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}
