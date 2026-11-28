import { ADMIN_VOUCHERS_DEMO } from "@/types";
import { AdminVouchers } from "./admin-vouchers";

export default function Page() {
  const referenceDate = new Date().toISOString().slice(0, 10);
  return <AdminVouchers initialVouchers={ADMIN_VOUCHERS_DEMO} referenceDate={referenceDate} />;
}
