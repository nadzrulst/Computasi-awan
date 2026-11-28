import { PanelTopbar } from "@/components/ui";
import { FtpContent } from "./ftp-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Akses FTP" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <FtpContent />
      </div>
    </>
  );
}
