import type { Metadata } from "next";
import { DashboardContent } from "./dashboard-content";

export const metadata: Metadata = {
  title: "Dashboard — Client Area",
  description: "Ringkasan layanan hosting aktif, status domain, dan tagihan terbaru Anda.",
};

export default function ClientDashboardPage() {
  return <DashboardContent />;
}
