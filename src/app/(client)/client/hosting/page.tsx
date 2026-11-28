import type { Metadata } from "next";
import { HostingContent } from "./hosting-content";

export const metadata: Metadata = {
  title: "Shared Hosting — Client Area",
  description:
    "Kelola paket shared hosting aktif, lanjutkan pesanan yang menunggu pembayaran, dan masuk ke CloudNova Panel.",
};

export default function ClientHostingPage() {
  return <HostingContent />;
}
