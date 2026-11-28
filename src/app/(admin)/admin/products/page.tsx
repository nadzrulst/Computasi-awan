import { AdminHostingPackages } from "./admin-hosting-packages";
import { ADMIN_HOSTING_PACKAGES_DEMO } from "@/types";

export default function Page() {
  return <AdminHostingPackages initialPackages={ADMIN_HOSTING_PACKAGES_DEMO} />;
}
