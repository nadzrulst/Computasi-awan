import { ADMIN_CUSTOMERS_DEMO, ADMIN_VPS_INSTANCES_DEMO } from "@/types";
import { AdminVpsInstances } from "./admin-vps-instances";

export default function Page() {
  return (
    <AdminVpsInstances
      customers={ADMIN_CUSTOMERS_DEMO}
      initialInstances={ADMIN_VPS_INSTANCES_DEMO}
      referenceDate="2026-11-24"
    />
  );
}
