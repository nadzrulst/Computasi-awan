import { AdminVpsPackages } from "./admin-vps-packages";
import { ADMIN_VPS_DASHBOARD_DEMO } from "@/types";

export default function Page() {
  return <AdminVpsPackages initialData={ADMIN_VPS_DASHBOARD_DEMO} />;
}
