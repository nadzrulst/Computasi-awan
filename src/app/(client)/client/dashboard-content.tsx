"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";
import { CLIENT_DASHBOARD_DEMO } from "@/types";
import { DashboardInvoiceCard } from "./dashboard-invoice-card";
import { DashboardNoticesCard } from "./dashboard-notices-card";
import { DashboardServerMetricsCard } from "./dashboard-server-metrics-card";
import { DashboardServiceCard } from "./dashboard-service-card";
import { DashboardStatCards } from "./dashboard-stat-cards";
import { DashboardTicketDialog } from "./dashboard-ticket-dialog";

export function DashboardContent() {
  const router = useRouter();
  const dashboard = CLIENT_DASHBOARD_DEMO;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTicketOpen, setIsTicketOpen] = useState(false);

  function handleRefresh() {
    setIsRefreshing(true);
    router.refresh();
    toast.success("Data dashboard diperbarui.");
    setTimeout(() => setIsRefreshing(false), 800);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Selamat Datang, ${dashboard.profile.name}`}
        desc="Ringkasan layanan hosting aktif, status domain, dan tagihan terbaru Anda."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge status="nonaktif">{dashboard.profile.tierLabel}</Badge>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="tracking-wide uppercase">{dashboard.node.label}</span>
              <span className="font-medium text-emerald-600">{dashboard.node.sla}</span>
            </span>
            <Btn variant="outline" onClick={handleRefresh} className="h-8 px-3 text-xs">
              <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
              Refresh
            </Btn>
          </div>
        }
      />

      <DashboardStatCards metrics={dashboard.metrics} />

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-7">
          <DashboardServiceCard service={dashboard.service} />
          <DashboardServerMetricsCard
            metrics={dashboard.serverMetrics}
            nodeHost={dashboard.service.serverNode}
          />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <DashboardInvoiceCard invoice={dashboard.invoice} />
          <DashboardNoticesCard
            notices={dashboard.notices}
            onOpenTicket={() => setIsTicketOpen(true)}
          />
        </div>
      </div>

      <DashboardTicketDialog open={isTicketOpen} onOpenChange={setIsTicketOpen} />
    </div>
  );
}
