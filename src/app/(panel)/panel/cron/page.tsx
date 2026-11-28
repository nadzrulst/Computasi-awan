import { PanelTopbar } from "@/components/ui";
import { PANEL_CRON_JOBS_DEMO } from "@/types";
import { CronContent } from "./cron-content";

export default function Page() {
  return (
    <>
      <PanelTopbar crumb="Cron Jobs" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <CronContent initialJobs={PANEL_CRON_JOBS_DEMO} />
      </div>
    </>
  );
}
