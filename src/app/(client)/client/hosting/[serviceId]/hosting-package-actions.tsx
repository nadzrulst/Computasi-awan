"use client";

import { useState } from "react";
import { ArrowUpRight, Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "@/components/ui";
import type { ClientHostingServiceDetail } from "@/types";
import { HostingBillingDialogs } from "./hosting-billing-dialogs";

type BillingDialog = "renew" | "upgrade" | null;

export function HostingPackageActions({ service }: { service: ClientHostingServiceDetail }) {
  const [activeDialog, setActiveDialog] = useState<BillingDialog>(null);

  function handleInvoiceDownload() {
    toast.info('Pada dialog cetak, pilih "Simpan sebagai PDF" untuk mengunduh faktur.');
    window.print();
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={() => setActiveDialog("renew")} className="px-3 py-1.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Perpanjang Sekarang
        </Btn>
        <Btn
          variant="outline"
          onClick={() => setActiveDialog("upgrade")}
          className="px-3 py-1.5 text-xs"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          Upgrade Paket
        </Btn>
        <Btn
          variant="ghost"
          onClick={handleInvoiceDownload}
          className="ml-auto px-3 py-1.5 text-xs"
        >
          <Download className="h-3.5 w-3.5" />
          Unduh Faktur PDF
        </Btn>
      </div>

      <HostingBillingDialogs
        service={service}
        activeDialog={activeDialog}
        onClose={() => setActiveDialog(null)}
      />
    </>
  );
}
