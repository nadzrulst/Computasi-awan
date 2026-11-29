import type { Metadata } from "next";
import "bootstrap-icons/font/bootstrap-icons.css";

export const metadata: Metadata = {
  title: "CloudNova Hosting — Solusi Web Hosting Cepat & Andal",
  description:
    "CloudNova Hosting menyediakan layanan shared hosting cepat, aman, dan terjangkau untuk website pribadi, blog, dan bisnis Anda.",
};

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`
        @keyframes cloudnova-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-floating { animation: cloudnova-float 4s ease-in-out infinite; }
      `}</style>
      {children}
    </>
  );
}
