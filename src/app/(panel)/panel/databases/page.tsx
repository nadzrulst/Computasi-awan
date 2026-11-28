import { PanelTopbar } from "@/components/ui";
import { PANEL_MARIADB_DEMO } from "@/types";
import { DatabaseContent } from "./database-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Database MariaDB" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <DatabaseContent initialData={PANEL_MARIADB_DEMO} />
      </div>
    </>
  );
}
