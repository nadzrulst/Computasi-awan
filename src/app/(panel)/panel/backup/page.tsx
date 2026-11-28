import { PanelTopbar } from "@/components/ui";
import { BackupContent } from "./backup-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Backup & Restore" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <BackupContent />
      </div>
    </>
  );
}
