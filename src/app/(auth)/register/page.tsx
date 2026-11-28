import type { Metadata } from "next";
import { AuthPortal } from "@/components/shared/auth-portal";
import { AUTH_SIDE_FEATURES } from "@/types";

export const metadata: Metadata = {
  title: "Daftar Akun",
};

export default function Page() {
  return <AuthPortal features={AUTH_SIDE_FEATURES} initialView="register" />;
}
