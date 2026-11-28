import { PanelTopbar } from "@/components/ui";
import { FileManagerContent } from "./file-manager-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="File Manager" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <FileManagerContent />
      </div>
    </>
  );
}
