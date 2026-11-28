import { LayoutGrid, ShieldCheck, Zap } from "lucide-react";
import type { AuthFeatureIcon, AuthFeatureItem } from "@/types";

const FEATURE_ICONS: Record<AuthFeatureIcon, React.ComponentType<{ className?: string }>> = {
  shield: ShieldCheck,
  grid: LayoutGrid,
  zap: Zap,
};

export function AuthSidePanel({ features }: { features: AuthFeatureItem[] }) {
  return (
    <section
      aria-label="Keunggulan CloudNova"
      className="hidden flex-col justify-between border-r border-slate-200 bg-slate-50 px-9 py-10 text-slate-800 md:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      <div>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-600 text-base font-extrabold text-white">
            kb
          </span>
          <div>
            <p className="text-lg leading-tight font-bold text-slate-900 dark:text-white">
              CloudNova
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Hosting &amp; VPS RDP</p>
          </div>
        </div>

        <h2 className="mt-14 max-w-xs text-xl leading-snug font-bold text-slate-900 dark:text-white">
          Hosting dan VPS RDP yang diurus dari satu panel.
        </h2>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Pantau layanan, perpanjang paket, dan kelola akun tanpa ribet.
        </p>
      </div>

      <ul className="space-y-4">
        {features.map((feature) => {
          const Icon = FEATURE_ICONS[feature.icon];
          return (
            <li key={feature.id} className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-blue-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400">
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {feature.title}
                </p>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
