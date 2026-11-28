import { ADMIN_VPS_ORDERS_DEMO } from "@/types";
import { AdminVpsOrders } from "./admin-vps-orders";

export default function Page() {
  return <AdminVpsOrders initialOrders={ADMIN_VPS_ORDERS_DEMO} referenceDate="2026-11-24" />;
}
