import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";

const ACTIVATION_STEPS = [
  {
    step: 1,
    title: "Cek pembayaran",
    desc: "Pastikan pesanan sudah dibayar.",
  },
  {
    step: 2,
    title: "Buat user RDP di server",
    desc: "Buat akun Windows dan atur batas resource.",
    activeDesc: "Sedang diproses saat ini…",
  },
  {
    step: 3,
    title: "Isi kredensial & kirim",
    desc: "Catat IP, user, dan password, lalu kirim ke pelanggan.",
  },
] as const;

export function VpsOrderSteps({ isActivating = false }: { isActivating?: boolean }) {
  return (
    <section aria-label="Alur aktivasi VPS RDP" className="grid gap-3.5 md:grid-cols-3">
      {ACTIVATION_STEPS.map((item) => {
        const isCurrent = isActivating && item.step === 2;
        return (
          <Card
            key={item.step}
            className={cn(
              "flex items-start gap-3 p-4 transition-colors",
              isCurrent && "border-blue-500 ring-2 ring-blue-100",
            )}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {item.step}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{item.title}</p>
              <p
                className={cn(
                  "mt-0.5 text-xs",
                  isCurrent ? "font-semibold text-blue-600" : "text-slate-500",
                )}
              >
                {isCurrent && "activeDesc" in item ? item.activeDesc : item.desc}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
