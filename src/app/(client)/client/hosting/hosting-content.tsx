"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { HostingSupportDialog } from "./hosting-dialogs";
import { HostingGuidanceCards } from "./hosting-guidance-cards";
import { HostingTable } from "./hosting-table";
import {
  CLIENT_HOSTING_NAMESERVERS,
  CLIENT_HOSTING_SERVICES,
  filterClientHostingServices,
} from "./hosting-utils";

const PAGE_SIZE = 5;

export function HostingContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [supportOpen, setSupportOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const filtered = useMemo(
    () => filterClientHostingServices(CLIENT_HOSTING_SERVICES, searchQuery),
    [searchQuery],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleSearchChange(val: string) {
    setSearchQuery(val);
    setCurrentPage(1);
  }

  function handleSubmitSupport(subject: string) {
    setSupportOpen(false);
    setToastMsg(`Tiket "${subject}" berhasil dikirim ke tim support.`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shared Hosting"
        desc="Kelola paket shared hosting aktif, lanjutkan pesanan yang menunggu pembayaran, dan masuk ke CloudNova Panel."
        right={
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold tracking-wider text-emerald-700 uppercase">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            <span>NODE ONLINE</span>
          </div>
        }
      />

      <HostingTable
        services={pageItems}
        totalCount={filtered.length}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <HostingGuidanceCards
        nameservers={CLIENT_HOSTING_NAMESERVERS}
        onCopySuccess={(msg) => setToastMsg(msg)}
        onOpenSupport={() => setSupportOpen(true)}
      />

      <HostingSupportDialog
        supportOpen={supportOpen}
        onCloseSupport={() => setSupportOpen(false)}
        onSubmitSupport={handleSubmitSupport}
      />

      {toastMsg && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}
