import { ADMIN_SERVER_MONITOR_DEMO, ADMIN_VPS_INSTANCES_DEMO } from "@/types";
import { AdminServers } from "./admin-servers";

export default function Page() {
  return (
    <AdminServers initialData={ADMIN_SERVER_MONITOR_DEMO} vpsInstances={ADMIN_VPS_INSTANCES_DEMO} />
  );
}
