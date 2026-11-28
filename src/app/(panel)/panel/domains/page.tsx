import { PanelTopbar } from "@/components/ui";
import { DomainContent } from "./domain-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Domain & SSL" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <DomainContent />
      </div>
    </>
  );
}
