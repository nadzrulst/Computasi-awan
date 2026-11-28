"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { WaAccountInfoDialog } from "@/components/shared/wa-account-info-dialog";
import { Btn, Card, PageHeader } from "@/components/ui";
import { CLOUDNOVA_DEFAULT_SERVER } from "@/lib/whatsapp";
import type { AdminCustomer, AdminHostingAccount, WaHostingAccountInfo } from "@/types";
import { HostingDeleteDialog, HostingSuspendDialog } from "./hosting-confirm-dialogs";
import { HostingDetailDialog } from "./hosting-detail-dialog";
import { HostingExtendDialog } from "./hosting-extend-dialog";
import { HostingFormDialog, type HostingFormValues } from "./hosting-form-dialog";
import { HostingStats } from "./hosting-stats";
import { HostingTable } from "./hosting-table";
import { HostingToolbar } from "./hosting-toolbar";
import {
  addMonthsToDate,
  generateHostingPassword,
  getDaysUntilDue,
  getHostingAccountStatus,
  HOSTING_PACKAGE_QUOTAS,
  type HostingStatusFilter,
} from "./hosting-utils";

export function AdminHosting({
  initialAccounts,
  customers,
  referenceDate,
}: {
  initialAccounts: AdminHostingAccount[];
  customers: AdminCustomer[];
  referenceDate: string;
}) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<HostingStatusFilter>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [detailTargetId, setDetailTargetId] = useState<number>();
  const [extendTarget, setExtendTarget] = useState<AdminHostingAccount>();
  const [suspendTarget, setSuspendTarget] = useState<AdminHostingAccount>();
  const [deleteTarget, setDeleteTarget] = useState<AdminHostingAccount>();
  const [waInfoTarget, setWaInfoTarget] = useState<WaHostingAccountInfo>();

  function buildAccountWaInfo(account: AdminHostingAccount): WaHostingAccountInfo {
    const customer = customers.find((item) => item.id === account.customerId);
    const quota = HOSTING_PACKAGE_QUOTAS[account.packageName];
    return {
      domain: account.domain,
      serverIp: CLOUDNOVA_DEFAULT_SERVER.serverIp,
      username: account.username,
      password: account.password,
      homeRoot: `/users/${account.username}/public_html`,
      quotaLabel: `${quota.diskGb} GB NVMe`,
      nameserver1: CLOUDNOVA_DEFAULT_SERVER.nameserver1,
      nameserver2: CLOUDNOVA_DEFAULT_SERVER.nameserver2,
      contactEmail: customer?.email ?? `admin@${account.domain}`,
      packageName: account.packageName,
      panelUrl: CLOUDNOVA_DEFAULT_SERVER.panelUrl,
      clientAreaUrl: CLOUDNOVA_DEFAULT_SERVER.clientAreaUrl,
      customerName: account.customerName,
      customerWhatsapp: customer?.phone ?? "",
    };
  }

  const detailTarget = useMemo(
    () => accounts.find((account) => account.id === detailTargetId),
    [accounts, detailTargetId],
  );

  const visibleAccounts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accounts.filter((account) => {
      const matchesQuery =
        account.domain.toLowerCase().includes(query) ||
        account.username.toLowerCase().includes(query) ||
        account.customerName.toLowerCase().includes(query);
      const status = getHostingAccountStatus(account, referenceDate);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [accounts, referenceDate, search, statusFilter]);

  function createAccount(values: HostingFormValues) {
    setAccounts((current) => {
      const nextId = Math.max(0, ...current.map((account) => account.id)) + 1;
      return [
        ...current,
        {
          id: nextId,
          domain: values.domain,
          username: values.username,
          password: values.password,
          customerId: values.customerId,
          customerName: values.customerName,
          packageName: values.packageName,
          diskUsedGb: 0,
          bandwidthUsedGb: 0,
          startedAt: referenceDate,
          dueAt: addMonthsToDate(referenceDate, values.periodMonths),
          isActive: true,
        },
      ];
    });
    setIsFormOpen(false);
    toast.success(`Akun ${values.domain} berhasil dibuat.`);
  }

  function handleToggleRequest(account: AdminHostingAccount) {
    if (account.isActive) {
      setSuspendTarget(account);
      return;
    }
    setAccounts((current) =>
      current.map((item) => (item.id === account.id ? { ...item, isActive: true } : item)),
    );
    toast.success(`Akun ${account.domain} diaktifkan kembali.`);
  }

  function confirmSuspend(reasonLabel: string) {
    if (!suspendTarget) return;
    setAccounts((current) =>
      current.map((item) => (item.id === suspendTarget.id ? { ...item, isActive: false } : item)),
    );
    toast.success(`Akun ${suspendTarget.domain} ditangguhkan (${reasonLabel}).`);
    setSuspendTarget(undefined);
  }

  function extendAccount(
    accountId: number,
    months: number,
    reactivate: boolean,
    notifyCustomer: boolean,
  ) {
    let extendedDomain = "";
    setAccounts((current) =>
      current.map((account) => {
        if (account.id !== accountId) return account;
        extendedDomain = account.domain;
        const baseDate =
          getDaysUntilDue(account.dueAt, referenceDate) < 0 ? referenceDate : account.dueAt;
        return {
          ...account,
          dueAt: addMonthsToDate(baseDate, months),
          isActive: account.isActive || reactivate,
        };
      }),
    );
    setExtendTarget(undefined);
    toast.success(
      `Masa aktif ${extendedDomain} diperpanjang ${months} bulan${
        notifyCustomer ? " dan invoice dikirim ke pelanggan" : ""
      }.`,
    );
  }

  function resetAccountPassword(account: AdminHostingAccount) {
    const nextPassword = generateHostingPassword();
    setAccounts((current) =>
      current.map((item) => (item.id === account.id ? { ...item, password: nextPassword } : item)),
    );
    toast.success("Password baru dibuat. Kirim ke pelanggan.");
  }

  async function copyCredential(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  }

  function deleteAccount() {
    if (!deleteTarget) return;
    setAccounts((current) => current.filter((account) => account.id !== deleteTarget.id));
    toast.success(`Akun ${deleteTarget.domain} dihapus permanen.`);
    setDeleteTarget(undefined);
  }

  return (
    <>
      <PageHeader
        title="Akun Shared Hosting"
        desc="Kelola akun hosting pelanggan: domain, pemakaian resource, masa aktif, dan penangguhan."
        right={
          <Btn onClick={() => setIsFormOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Buat Akun Hosting
          </Btn>
        }
      />

      <div className="space-y-6">
        <HostingStats accounts={accounts} referenceDate={referenceDate} />
        <Card>
          <HostingToolbar
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            search={search}
            statusFilter={statusFilter}
            totalCount={accounts.length}
            visibleCount={visibleAccounts.length}
          />
          <HostingTable
            accounts={visibleAccounts}
            deletingAccountId={deleteTarget?.id}
            extendingAccountId={extendTarget?.id}
            onDelete={setDeleteTarget}
            onDetail={(account) => setDetailTargetId(account.id)}
            onExtend={setExtendTarget}
            onOpenWaInfo={(account) => setWaInfoTarget(buildAccountWaInfo(account))}
            onToggle={handleToggleRequest}
            referenceDate={referenceDate}
            suspendingAccountId={suspendTarget?.id}
          />
        </Card>
      </div>

      <HostingFormDialog
        customers={customers}
        existingDomains={accounts.map((account) => account.domain)}
        existingUsernames={accounts.map((account) => account.username)}
        onOpenChange={setIsFormOpen}
        onSave={createAccount}
        open={isFormOpen}
      />
      <HostingDetailDialog
        account={detailTarget}
        onClose={() => setDetailTargetId(undefined)}
        onCopy={copyCredential}
        onOpenWaInfo={(account) => {
          setDetailTargetId(undefined);
          setWaInfoTarget(buildAccountWaInfo(account));
        }}
        onResetPassword={resetAccountPassword}
        referenceDate={referenceDate}
      />
      <WaAccountInfoDialog info={waInfoTarget} onClose={() => setWaInfoTarget(undefined)} />
      <HostingExtendDialog
        account={extendTarget}
        onClose={() => setExtendTarget(undefined)}
        onConfirm={extendAccount}
        referenceDate={referenceDate}
      />
      <HostingSuspendDialog
        account={suspendTarget}
        onClose={() => setSuspendTarget(undefined)}
        onConfirm={confirmSuspend}
      />
      <HostingDeleteDialog
        account={deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onDelete={deleteAccount}
        referenceDate={referenceDate}
      />
    </>
  );
}
