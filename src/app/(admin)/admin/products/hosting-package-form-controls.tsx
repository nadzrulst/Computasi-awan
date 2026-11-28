import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function PackageFormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-wider text-blue-700 uppercase after:h-px after:flex-1 after:bg-slate-200">
        {title}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function PackageFormField({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label className="text-sm font-medium text-slate-700">
        {label}
        {children}
      </label>
      {hint && <p className="text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

export function PackageUnitInput({
  value,
  onChange,
  prefix,
  suffix,
  min,
  max,
  step,
}: {
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  min: string;
  max?: string;
  step?: string;
}) {
  return (
    <div className="relative">
      <Input
        className={cn(prefix && "pl-10", suffix && "pr-16")}
        max={max}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        required
        step={step}
        type="number"
        value={value}
      />
      {prefix && (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-slate-500">
          {prefix}
        </span>
      )}
      {suffix && (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-slate-500">
          {suffix}
        </span>
      )}
    </div>
  );
}

export function isBandwidth(
  value: string | null,
): value is "10 GB" | "50 GB" | "100 GB" | "250 GB" | "Unlimited" {
  return (
    value === "10 GB" ||
    value === "50 GB" ||
    value === "100 GB" ||
    value === "250 GB" ||
    value === "Unlimited"
  );
}

export function isPhpVersion(value: string | null): value is "7.4" | "8.1" | "8.2" | "8.3" {
  return value === "7.4" || value === "8.1" || value === "8.2" || value === "8.3";
}
