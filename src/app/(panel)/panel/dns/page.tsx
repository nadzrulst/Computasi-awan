import { PanelTopbar } from "@/components/ui";
import { PANEL_DNS_ZONES_DEMO } from "@/types";
import { DnsContent } from "./dns-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="DNS Zone Editor" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <DnsContent initialZones={PANEL_DNS_ZONES_DEMO} />
      </div>
    </>
  );
}
