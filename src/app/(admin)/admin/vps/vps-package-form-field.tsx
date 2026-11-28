import { cn } from "@/lib/utils";

export function VpsPackageFormField({
  label,
  className,
  children,
  hint,
  error,
  required = false,
  optional = false,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <div className={cn("grid gap-1.5 text-sm font-medium text-slate-700", className)}>
      <span className="flex items-center justify-between gap-2">
        <span>
          {label}
          {required && <span className="ml-1 text-red-600">*</span>}
        </span>
        {optional && <span className="text-xs font-normal text-slate-500">(Opsional)</span>}
      </span>
      {children}
      {error ? (
        <span className="text-xs font-normal text-red-600" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="text-xs font-normal text-slate-500">{hint}</span>
      )}
    </div>
  );
}
