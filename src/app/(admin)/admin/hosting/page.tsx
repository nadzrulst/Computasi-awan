import { ADMIN_CUSTOMERS_DEMO, ADMIN_HOSTING_ACCOUNTS_DEMO } from "@/types";
import { AdminHosting } from "./admin-hosting";

export default function Page() {
  return (
    <AdminHosting
      customers={ADMIN_CUSTOMERS_DEMO}
      initialAccounts={ADMIN_HOSTING_ACCOUNTS_DEMO}
      referenceDate="2026-11-24"
    />
  );
}
