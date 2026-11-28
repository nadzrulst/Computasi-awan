import type { Metadata } from "next";
import { AccountContent } from "./account-content";

export const metadata: Metadata = {
  title: "Pengaturan Akun — Panel",
  description:
    "Kelola informasi profil, kata sandi, autentikasi dua faktor, dan sesi aktif akun hosting Anda.",
};

export default function AccountPage() {
  return <AccountContent />;
}
