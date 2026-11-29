"use client";

import { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 right-0 left-0 z-50 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md transition-all duration-150">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#1F2937]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F58220] text-white shadow-xs">
              <i className="bi bi-cloud-fill text-xl"></i>
            </span>
            CloudNova<span className="text-[#F58220]">.</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden items-center gap-1.5 md:flex">
            <Link
              href="/#home"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Home
            </Link>
            <Link
              href="/#features"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Fitur
            </Link>
            <Link
              href="/#pricing"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Harga
            </Link>
            <Link
              href="/#testimonials"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Testimoni
            </Link>
            <Link
              href="/#infrastructure"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Infrastruktur
            </Link>
            <Link
              href="/status"
              className="flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span> Status
              Server
            </Link>
            <Link
              href="/#faq"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#374151] transition-colors hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              FAQ
            </Link>
          </div>

          {/* Action Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            <a
              href="https://wa.me/628996217895"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[#D1D5DB] bg-white px-4 py-2.5 text-xs font-semibold text-[#1F2937] transition-all hover:border-[#F58220] hover:bg-[#FDEEE2]/50 hover:text-[#F58220]"
            >
              Hubungi Kami
            </a>
            <Link
              href="/#pricing"
              className="flex items-center gap-1.5 rounded-md bg-[#F58220] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#E06D0B]"
            >
              Mulai Sekarang <i className="bi bi-arrow-up-right"></i>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-md border border-[#E5E7EB] bg-white p-2 text-[#1F2937] hover:bg-[#F6F7F9]"
              aria-label="Toggle Menu"
            >
              <i className={`bi ${mobileMenuOpen ? "bi-x-lg" : "bi-list"} text-2xl`}></i>
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="mt-2 mb-4 space-y-1.5 rounded-lg border border-[#E5E7EB] bg-white p-4 py-4 shadow-sm md:hidden">
            <Link
              href="/#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#374151] hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Home
            </Link>
            <Link
              href="/#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#374151] hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Fitur
            </Link>
            <Link
              href="/#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#374151] hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Harga
            </Link>
            <Link
              href="/#testimonials"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#374151] hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Testimoni
            </Link>
            <Link
              href="/#infrastructure"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#374151] hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              Infrastruktur
            </Link>
            <Link
              href="/status"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
              Status Server
            </Link>
            <Link
              href="/#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#374151] hover:bg-[#FDEEE2] hover:text-[#1F2937]"
            >
              FAQ
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-[#EBECEF] pt-3">
              <Link
                href="/cart?plan=business"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full rounded-md bg-[#F58220] py-2.5 text-center text-xs font-semibold text-white hover:bg-[#E06D0B]"
              >
                Pesan Hosting Sekarang
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
