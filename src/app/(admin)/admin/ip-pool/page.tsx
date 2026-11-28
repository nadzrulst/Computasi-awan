import { ADMIN_IP_POOL_DEMO } from "@/types";
import { AdminIpPool } from "./admin-ip-pool";

export default function Page() {
  return <AdminIpPool initialEntries={ADMIN_IP_POOL_DEMO} />;
}
