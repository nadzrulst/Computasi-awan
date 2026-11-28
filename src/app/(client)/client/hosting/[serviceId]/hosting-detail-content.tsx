import type { ClientHostingServiceDetail } from "@/types";
import { HostingAccessCard } from "./hosting-access-card";
import { HostingBackupBanner } from "./hosting-backup-banner";
import { HostingDetailHeader } from "./hosting-detail-header";
import { HostingPackageCard } from "./hosting-package-card";
import { HostingResourceCard } from "./hosting-resource-card";
import { HostingShortcutsCard } from "./hosting-shortcuts-card";

export function HostingDetailContent({ service }: { service: ClientHostingServiceDetail }) {
  return (
    <div className="space-y-5">
      <HostingDetailHeader service={service} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <HostingPackageCard service={service} />
          <HostingAccessCard service={service} />
          <HostingBackupBanner service={service} />
        </div>

        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
          <HostingResourceCard service={service} />
          <HostingShortcutsCard />
        </div>
      </div>
    </div>
  );
}
