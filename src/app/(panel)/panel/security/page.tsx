import type { Metadata } from "next";
import { SECURITY_PAGE_DATA } from "./security-utils";
import { SecurityContent } from "./security-content";

export const metadata: Metadata = {
  title: "Security & SSL — Panel",
  description: "Konfigurasi SSL/TLS, SSH keys, IP blacklist, dan firewall defense.",
};

export default function SecurityPage() {
  return <SecurityContent data={SECURITY_PAGE_DATA} />;
}
