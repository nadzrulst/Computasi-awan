import { ADMIN_CUSTOMERS_DEMO } from "@/types";
import { AdminCustomers } from "./admin-customers";

export default function Page() {
  return <AdminCustomers defaultJoinedDate="2026-11-26" initialCustomers={ADMIN_CUSTOMERS_DEMO} />;
}
