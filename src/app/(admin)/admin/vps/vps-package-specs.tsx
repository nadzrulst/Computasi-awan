import { cn } from "@/lib/utils";
import type { AdminVpsPackage } from "@/types";

export function VpsPackageSpecs({ hostingPackage }: { hostingPackage: AdminVpsPackage }) {
  return (
    <div className="flex max-w-[330px] flex-wrap gap-1.5">
      <Spec>{hostingPackage.vcpu} vCPU</Spec>
      <Spec>{hostingPackage.ramGb} GB RAM</Spec>
      <Spec>{hostingPackage.storageGb} GB NVMe</Spec>
      <Spec>{hostingPackage.bandwidth}</Spec>
      <Spec variant="info">{hostingPackage.operatingSystem}</Spec>
      <Spec>{hostingPackage.location}</Spec>
    </div>
  );
}

function Spec({ children, variant }: { children: React.ReactNode; variant?: "info" }) {
  return (
    <span
      className={cn(
        "rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600",
        variant === "info" && "bg-blue-50 text-blue-700",
      )}
    >
      {children}
    </span>
  );
}
