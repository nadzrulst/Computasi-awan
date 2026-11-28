import { PanelTopbar } from "@/components/ui";
import { EmailContent } from "./email-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Akun Email" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <EmailContent />
      </div>
    </>
  );
}
