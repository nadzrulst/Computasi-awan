import { PanelTopbar } from "@/components/ui";
import { SubdomainContent } from "./subdomain-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Subdomain" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <SubdomainContent />
      </div>
    </>
  );
}
