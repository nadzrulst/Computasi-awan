import { ADMIN_CUSTOMERS_DEMO, ADMIN_HOSTING_ORDERS_DEMO } from "@/types";
import { AdminHostingOrders } from "./admin-hosting-orders";

export default function Page() {
  return (
    <AdminHostingOrders
      customers={ADMIN_CUSTOMERS_DEMO}
      initialOrders={ADMIN_HOSTING_ORDERS_DEMO}
      referenceDate="2026-11-24"
    />
  );
}
