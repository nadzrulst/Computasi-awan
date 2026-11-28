import type { Metadata } from "next";
import { PanelTopbar } from "@/components/ui";
import { PanelServerInfo } from "./panel-server-info";
import { PanelToolDirectory } from "./panel-tool-directory";

export const metadata: Metadata = {
  title: "Dashboard — Panel",
  description: "Pintasan alat pengelolaan hosting dan ringkasan informasi server Anda.",
};

export default function PanelDashboardPage() {
  return (
    <>
      <PanelTopbar crumb="Dashboard" />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="lg:col-span-2">
            <PanelToolDirectory />
          </div>
          <div className="lg:col-span-1">
            <PanelServerInfo />
          </div>
        </div>
      </div>
    </>
  );
}
