import { ADMIN_SYSTEM_SETTINGS_DEMO } from "@/types";
import { AdminSettings } from "./admin-settings";

export default function Page() {
  return <AdminSettings initialSettings={ADMIN_SYSTEM_SETTINGS_DEMO} />;
}
