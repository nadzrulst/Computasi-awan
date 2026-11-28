import { Info } from "lucide-react";

export function VpsPackageFormNotice() {
  return (
    <div className="mx-6 mt-5 flex shrink-0 items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-800">
      <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        Perubahan spesifikasi, kuota slot, atau harga akan otomatis disinkronkan ke katalog
        penawaran landing page <strong>CloudNova</strong>.
      </p>
    </div>
  );
}
