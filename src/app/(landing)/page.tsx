"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "./landing-navbar";
import Footer from "./landing-footer";

const FAQS = [
  {
    q: "Apakah saya bisa upgrade paket hosting kapan saja tanpa downtime?",
    a: "Bisa. Anda dapat melakukan upgrade dari paket Starter ke Business atau Professional kapan saja melalui area klien. Proses migrasi resource berjalan otomatis tanpa menghapus file website maupun memutus layanan aktif.",
  },
  {
    q: "Bagaimana cara klaim domain gratis pada paket Business dan Professional?",
    a: "Pilih durasi berlangganan minimal 12 bulan (1 tahun) pada halaman checkout, lalu masukkan nama domain (.com, .id, atau .net) yang diinginkan. Biaya registrasi tahun pertama otomatis terpotong menjadi Rp0.",
  },
  {
    q: "Apakah CloudNova mendukung instalasi WordPress dan aplikasi PHP/MySQL?",
    a: "Ya. Seluruh paket dilengkapi cPanel dengan Softaculous Auto Installer sehingga Anda bisa memasang WordPress, Laravel, atau CMS lainnya hanya dalam sekali klik, lengkap dengan versi PHP selector dan MariaDB/MySQL.",
  },
  {
    q: "Seberapa sering backup otomatis dilakukan pada server?",
    a: "Sistem kami menjalankan snapshot backup harian dan mingguan secara otomatis ke server penyimpanan terpisah (off-site) untuk menjaga keamanan data Anda dari kesalahan konfigurasi atau serangan malware.",
  },
  {
    q: "Berapa lama akun hosting aktif setelah pembayaran dikonfirmasi?",
    a: "Setelah konfirmasi pembayaran melalui QRIS, Virtual Account, atau tim support WhatsApp kami selesai, detail akses cPanel dan nameserver akan langsung dikirimkan ke email Anda dalam hitungan menit.",
  },
];

export default function HomePage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [domainSearch, setDomainSearch] = useState("");
  const [domainResult, setDomainResult] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Advisor State
  const [advisorVisitors, setAdvisorVisitors] = useState<"starter" | "business" | "pro">(
    "business",
  );
  const [advisorType, setAdvisorType] = useState<"starter" | "business" | "pro">("business");

  const checkDomain = () => {
    let clean = domainSearch.trim().toLowerCase();
    if (!clean) return;
    if (!clean.includes(".")) clean += ".com";
    setDomainResult(clean);
  };

  const getRecommendedPlan = () => {
    if (advisorVisitors === "pro" || advisorType === "pro") {
      return {
        title: "Paket Professional Hosting",
        price: "Rp89.000/bln",
        reason: "Resource tinggi, 50 GB NVMe SSD & database unlimited untuk traffic padat.",
        href: "/cart?plan=professional",
      };
    } else if (advisorVisitors === "starter" && advisorType === "starter") {
      return {
        title: "Paket Starter Hosting",
        price: "Rp25.000/bln",
        reason: "Pilihan sangat hemat & pas untuk blog pribadi atau web profil dasar.",
        href: "/cart?plan=starter",
      };
    } else {
      return {
        title: "Paket Business Hosting",
        price: "Rp49.000/bln",
        reason: "Kapasitas 30 GB SSD, backup rutin, dan email profesional cocok untuk UMKM.",
        href: "/cart?plan=business",
      };
    }
  };

  const recommended = getRecommendedPlan();

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#1F2937]">
      <Navbar />

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative overflow-hidden border-b border-[#E5E7EB] pt-36 pb-20 md:pt-44 md:pb-28"
      >
        {/* Subtle Warm Glow */}
        <div className="pointer-events-none absolute top-1/4 right-10 -z-10 h-[350px] w-[500px] rounded-full bg-[#F58220]/10 blur-[130px]"></div>
        <div className="pointer-events-none absolute top-1/3 -left-20 -z-10 h-[350px] w-[350px] rounded-full bg-[#3B82F6]/5 blur-[120px]"></div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Content */}
            <div className="text-center lg:col-span-7 lg:text-left">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#F58220]/25 bg-[#FDEEE2] px-3.5 py-1.5 text-xs font-semibold text-[#C25E08]">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                Next.js Powered Hosting &bull; High Reliability
              </div>

              <h1 className="mb-6 text-4xl leading-[1.15] font-extrabold tracking-tight text-[#1F2937] sm:text-5xl lg:text-6xl">
                Hosting Super Cepat.{" "}
                <span className="mt-1 block text-[#F58220]">Website Tanpa Hambatan.</span>
              </h1>

              <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-[#6B7280] sm:text-lg lg:mx-0">
                Bangun website impianmu bersama CloudNova Hosting. Hadir dengan Pure NVMe/SSD,
                proteksi SSL gratis, cPanel ready, dan target uptime 99.9%.
              </p>

              {/* CTAs */}
              <div className="mb-10 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <Link
                  href="/#pricing"
                  className="flex items-center gap-2 rounded-md bg-[#F58220] px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#E06D0B]"
                >
                  Lihat Paket Hosting <i className="bi bi-arrow-right"></i>
                </Link>
                <Link
                  href="/#features"
                  className="rounded-md border border-[#D1D5DB] bg-white px-6 py-3.5 text-sm font-semibold text-[#1F2937] transition-all hover:border-[#F58220] hover:text-[#F58220]"
                >
                  Pelajari Fitur
                </Link>
              </div>

              {/* Domain Checker Box */}
              <div className="mx-auto mb-4 max-w-lg rounded-lg border border-[#EBECEF] bg-white p-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)] lg:mx-0">
                <div className="flex flex-col items-center gap-2 sm:flex-row">
                  <div className="relative flex w-full flex-1 items-center">
                    <i className="bi bi-search absolute left-3.5 text-sm text-[#6B7280]"></i>
                    <input
                      type="text"
                      value={domainSearch}
                      onChange={(e) => setDomainSearch(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && checkDomain()}
                      placeholder="Cari domain impian Anda (contoh: bisnis.id)..."
                      className="w-full bg-transparent py-2 pr-4 pl-10 text-sm text-[#1F2937] placeholder-[#6B7280] focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={checkDomain}
                    className="w-full shrink-0 cursor-pointer rounded-md bg-[#F58220] px-5 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#E06D0B] sm:w-auto"
                  >
                    Cek Domain
                  </button>
                </div>
                {domainResult && (
                  <div className="mt-2 flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    <span>
                      âœ“ Domain <strong>{domainResult}</strong> tersedia!
                    </span>
                    <Link
                      href={`/cart?plan=business&domain=${encodeURIComponent(domainResult)}`}
                      className="font-bold text-emerald-900 underline hover:text-[#F58220]"
                    >
                      Klaim di Checkout &rarr;
                    </Link>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-3 text-xs text-[#6B7280] lg:justify-start">
                <span>Ekstensi Populer:</span>
                <span className="font-semibold text-[#374151]">.com</span>
                <span className="font-semibold text-[#374151]">.id</span>
                <span className="font-semibold text-[#374151]">.co.id</span>
                <span className="font-semibold text-[#374151]">.net</span>
              </div>
            </div>

            {/* Right Visual Server Card */}
            <div className="flex justify-center lg:col-span-5">
              <div className="relative w-full max-w-md">
                <div className="animate-floating rounded-lg border border-[#EBECEF] bg-white p-6 shadow-[0_10px_30px_rgba(31,41,55,0.06)]">
                  <div className="mb-5 flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider text-[#F58220] uppercase">
                        CloudNova Control Node
                      </span>
                      <h4 className="mt-0.5 text-base font-bold text-[#1F2937]">
                        Live Server Overview
                      </h4>
                    </div>
                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> Operational
                    </span>
                  </div>

                  <div className="my-6 flex justify-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#F58220]/20 bg-[#FDEEE2]">
                      <i className="bi bi-cloud-check-fill text-5xl text-[#F58220]"></i>
                    </div>
                  </div>

                  <div className="mb-6 space-y-3">
                    <div className="flex justify-between text-xs font-medium text-[#374151]">
                      <span>Server Performance</span>
                      <span className="font-semibold text-emerald-600">99.98% Optimal</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                      <div className="h-full w-[88%] rounded-full bg-[#F58220]"></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-md border border-[#EBECEF] bg-[#F9FAFB] p-3">
                      <span className="mb-1 block text-[#6B7280]">CPU Load</span>
                      <strong className="text-base font-bold text-[#1F2937]">14% Avg</strong>
                    </div>
                    <div className="rounded-md border border-[#EBECEF] bg-[#F9FAFB] p-3">
                      <span className="mb-1 block text-[#6B7280]">NVMe Storage</span>
                      <strong className="text-base font-bold text-[#1F2937]">Ultra Fast</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="border-b border-[#E5E7EB] bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-[#F58220] uppercase">
              Mengapa CloudNova?
            </span>
            <h2 className="mt-2 mb-4 text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl">
              Infrastruktur Modern untuk Semua Kebutuhan.
            </h2>
            <p className="text-sm leading-relaxed text-[#6B7280]">
              Semua paket shared hosting telah dilengkapi dengan optimasi stack terbaik untuk
              menunjang kecepatan website Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1 hover:border-[#F58220]">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#FFA000]/15 text-2xl text-[#FFA000]">
                <i className="bi bi-lightning-charge-fill"></i>
              </div>
              <h3 className="mb-2 text-base font-bold text-[#1F2937]">NVMe SSD Storage</h3>
              <p className="text-xs leading-relaxed text-[#6B7280]">
                Penyimpanan solid-state tercepat untuk memastikan load time website dan query
                database berlangsung instan.
              </p>
            </div>

            <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1 hover:border-[#F58220]">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#8B5CF6]/15 text-2xl text-[#8B5CF6]">
                <i className="bi bi-shield-lock-fill"></i>
              </div>
              <h3 className="mb-2 text-base font-bold text-[#1F2937]">AutoSSL Gratis</h3>
              <p className="text-xs leading-relaxed text-[#6B7280]">
                Keamanan enkripsi HTTPS dipasang otomatis untuk seluruh domain dan subdomain Anda
                tanpa biaya tambahan.
              </p>
            </div>

            <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1 hover:border-[#F58220]">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#3B82F6]/15 text-2xl text-[#3B82F6]">
                <i className="bi bi-hdd-stack-fill"></i>
              </div>
              <h3 className="mb-2 text-base font-bold text-[#1F2937]">cPanel Control Panel</h3>
              <p className="text-xs leading-relaxed text-[#6B7280]">
                Kelola file website, database MySQL, domain, dan email bisnis dengan tampilan dasbor
                cPanel yang mudah.
              </p>
            </div>

            <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1 hover:border-[#F58220]">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#14B8A6]/15 text-2xl text-[#14B8A6]">
                <i className="bi bi-headset"></i>
              </div>
              <h3 className="mb-2 text-base font-bold text-[#1F2937]">Support WhatsApp</h3>
              <p className="text-xs leading-relaxed text-[#6B7280]">
                Dapatkan respon bantuan cepat langsung dari teknisi kami via WhatsApp saat
                menghadapi kendala website.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section
        id="pricing"
        className="relative overflow-hidden border-b border-[#E5E7EB] bg-[#F6F7F9] py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-[#F58220] uppercase">
              Harga Transparan &amp; Bersahabat
            </span>
            <h2 className="mt-2 mb-4 text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl">
              Pilih Paket Hosting Sesuai Kebutuhan Anda.
            </h2>
            <p className="text-sm leading-relaxed text-[#6B7280]">
              Mulai langkah digital Anda hari ini. Nikmati potongan ekstra untuk langganan tahunan!
            </p>

            {/* Toggle Billing */}
            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white p-1 shadow-2xs">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-bold transition-all ${
                  billingCycle === "monthly"
                    ? "bg-[#F58220] text-white"
                    : "text-[#6B7280] hover:text-[#1F2937]"
                }`}
              >
                Bulanan
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition-all ${
                  billingCycle === "yearly"
                    ? "bg-[#F58220] text-white"
                    : "text-[#6B7280] hover:text-[#1F2937]"
                }`}
              >
                Tahunan{" "}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    billingCycle === "yearly"
                      ? "bg-white/20 text-white"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  Hemat 20%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards Grid */}
          <div className="mb-16 grid grid-cols-1 items-stretch gap-8 md:grid-cols-3">
            {/* 1. Starter */}
            <div className="flex flex-col justify-between rounded-md border border-[#EBECEF] bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-[#F58220]">
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#3B82F6]/12 text-xl text-[#3B82F6]">
                  <i className="bi bi-rocket-takeoff"></i>
                </div>
                <h3 className="mb-1 text-xl font-bold text-[#1F2937]">Starter</h3>
                <p className="mb-6 text-xs text-[#6B7280]">
                  Pilihan ekonomis untuk blog pribadi atau portfolio.
                </p>

                <div className="mb-6">
                  <span className="text-3xl font-extrabold text-[#1F2937]">
                    {billingCycle === "yearly" ? "Rp20.000" : "Rp25.000"}
                  </span>
                  <span className="text-xs text-[#6B7280]">/bulan</span>
                </div>

                <div className="mb-6 h-px w-full bg-[#E5E7EB]"></div>

                <ul className="mb-8 space-y-3.5 text-xs text-[#374151]">
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 1 Website
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 10 GB NVMe SSD
                    Storage
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Gratis SSL Unlimited
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 1 Database MySQL
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 2 Akun Email Bisnis
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> cPanel Control Panel
                  </li>
                </ul>
              </div>

              <Link
                href="/cart?plan=starter"
                className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] py-3 text-center text-xs font-bold text-[#1F2937] transition-all hover:border-[#F58220] hover:bg-[#FDEEE2] hover:text-[#F58220]"
              >
                Pilih Starter &rarr;
              </Link>
            </div>

            {/* 2. Business (Featured) */}
            <div className="relative flex transform flex-col justify-between rounded-md border-2 border-[#F58220] bg-white p-8 shadow-[0_12px_30px_rgba(245,130,32,0.1)] md:-translate-y-2">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#F58220] px-4 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-xs">
                Paling Populer
              </span>

              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#FDEEE2] text-xl text-[#F58220]">
                  <i className="bi bi-building"></i>
                </div>
                <h3 className="mb-1 text-xl font-bold text-[#1F2937]">Business</h3>
                <p className="mb-6 text-xs text-[#6B7280]">
                  Performa optimal untuk toko online dan bisnis UMKM.
                </p>

                <div className="mb-6">
                  <span className="text-3xl font-extrabold text-[#1F2937]">
                    {billingCycle === "yearly" ? "Rp39.200" : "Rp49.000"}
                  </span>
                  <span className="text-xs text-[#6B7280]">/bulan</span>
                </div>

                <div className="mb-6 h-px w-full bg-[#E5E7EB]"></div>

                <ul className="mb-8 space-y-3.5 text-xs text-[#374151]">
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 5 Website
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 30 GB NVMe SSD
                    Storage
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Gratis Domain
                    (.com/.id)*
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Gratis SSL Unlimited
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 5 Database MySQL
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 10 Akun Email Bisnis
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Backup Berkala
                    Otomatis
                  </li>
                </ul>
              </div>

              <Link
                href="/cart?plan=business"
                className="w-full rounded-md bg-[#F58220] py-3.5 text-center text-xs font-bold text-white shadow-xs transition-all hover:bg-[#E06D0B]"
              >
                Pilih Paket Business &rarr;
              </Link>
            </div>

            {/* 3. Professional */}
            <div className="flex flex-col justify-between rounded-md border border-[#EBECEF] bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-[#F58220]">
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#14B8A6]/12 text-xl text-[#14B8A6]">
                  <i className="bi bi-gem"></i>
                </div>
                <h3 className="mb-1 text-xl font-bold text-[#1F2937]">Professional</h3>
                <p className="mb-6 text-xs text-[#6B7280]">
                  Kapasitas maksimal untuk agensi, developer &amp; multi-web.
                </p>

                <div className="mb-6">
                  <span className="text-3xl font-extrabold text-[#1F2937]">
                    {billingCycle === "yearly" ? "Rp71.200" : "Rp89.000"}
                  </span>
                  <span className="text-xs text-[#6B7280]">/bulan</span>
                </div>

                <div className="mb-6 h-px w-full bg-[#E5E7EB]"></div>

                <ul className="mb-8 space-y-3.5 text-xs text-[#374151]">
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 10 Website
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> 50 GB NVMe SSD
                    Storage
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Gratis Domain
                    (.com/.id)*
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Unlimited Database
                    MySQL
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Unlimited Akun Email
                  </li>
                  <li className="flex items-center gap-2.5">
                    <i className="bi bi-check-circle-fill text-[#F58220]"></i> Prioritas VIP Support
                  </li>
                </ul>
              </div>

              <Link
                href="/cart?plan=professional"
                className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] py-3 text-center text-xs font-bold text-[#1F2937] transition-all hover:border-[#F58220] hover:bg-[#FDEEE2] hover:text-[#F58220]"
              >
                Pilih Professional &rarr;
              </Link>
            </div>
          </div>

          {/* ADVISOR CALCULATOR BOX */}
          <div className="rounded-lg border border-[#EBECEF] bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="rounded-full bg-[#FDEEE2] px-3 py-1 text-[10px] font-bold tracking-wider text-[#C25E08] uppercase">
                  Hosting Advisor
                </span>
                <h3 className="mt-2 mb-2 text-2xl font-bold text-[#1F2937]">
                  Bingung Memilih Paket?
                </h3>
                <p className="text-xs leading-relaxed text-[#6B7280]">
                  Gunakan kalkulator rekomendasi kami. Pilih perkiraan traffic dan jenis website
                  untuk mendapatkan paket yang efisien tanpa membayar berlebihan.
                </p>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                      Traffic Pengunjung Bulanan:
                    </label>
                    <select
                      value={advisorVisitors}
                      onChange={(e) =>
                        setAdvisorVisitors(e.target.value as "starter" | "business" | "pro")
                      }
                      className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-xs text-[#1F2937] focus:border-[#F58220] focus:outline-none"
                    >
                      <option value="starter">&lt; 10.000 Pengunjung</option>
                      <option value="business">10.000 - 50.000 Pengunjung</option>
                      <option value="pro">&gt; 50.000 Pengunjung</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                      Jenis Kebutuhan Website:
                    </label>
                    <select
                      value={advisorType}
                      onChange={(e) =>
                        setAdvisorType(e.target.value as "starter" | "business" | "pro")
                      }
                      className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-xs text-[#1F2937] focus:border-[#F58220] focus:outline-none"
                    >
                      <option value="starter">Blog Pribadi / Portfolio</option>
                      <option value="business">Toko Online / Web UMKM</option>
                      <option value="pro">Portal Berita / Agensi Web</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between gap-4 rounded-md border border-[#F58220]/30 bg-[#FDEEE2]/60 p-4 sm:flex-row">
                  <div>
                    <span className="block text-[10px] font-semibold text-[#C25E08]">
                      Rekomendasi Paket Pas:
                    </span>
                    <strong className="block text-base font-bold text-[#1F2937]">
                      {recommended.title} ({recommended.price})
                    </strong>
                    <span className="text-xs text-[#374151]">{recommended.reason}</span>
                  </div>
                  <Link
                    href={recommended.href}
                    className="shrink-0 rounded-md bg-[#F58220] px-5 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#E06D0B]"
                  >
                    Ambil Paket Ini &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section id="testimonials" className="border-b border-[#E5E7EB] bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-[#F58220] uppercase">
              Testimoni Klien
            </span>
            <h2 className="mt-2 mb-4 text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl">
              Dipercaya Developer, UMKM &amp; Kreator Digital.
            </h2>
            <p className="text-sm leading-relaxed text-[#6B7280]">
              Pengalaman nyata pengguna yang memindahkan website dan toko online mereka ke
              infrastruktur CloudNova Hosting.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: "Rizky Pratama",
                role: "Founder Toko Kopi Nusantara",
                plan: "Paket Business",
                quote:
                  "Pindah dari hosting lama ke CloudNova langsung terasa bedanya. Halaman checkout WooCommerce jadi jauh lebih ringan dan respon CS WhatsApp cepat banget pas setting DNS.",
              },
              {
                name: "Nadia Putri Maharani",
                role: "Freelance Web Developer",
                plan: "Paket Professional",
                quote:
                  "Kelola 8 website klien dalam satu cPanel berjalan mulus tanpa lemot. NVMe SSD-nya kencang dan AutoSSL langsung aktif otomatis setiap kali tambah subdomain baru.",
              },
              {
                name: "Dimas Saputra",
                role: "Mahasiswa & Tech Blogger",
                plan: "Paket Starter",
                quote:
                  "Harganya ramah di kantong mahasiswa tapi performanya tidak murahan. Dipakai untuk blog teknis dan proyek portofolio kuliah selalu stabil dengan uptime tinggi.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-md border border-[#EBECEF] bg-[#F9FAFB] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-[#F58220]"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-[#FFA000]">
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                    </div>
                    <span className="rounded-full bg-[#FDEEE2] px-2.5 py-0.5 text-[10px] font-bold text-[#C25E08]">
                      {item.plan}
                    </span>
                  </div>
                  <p className="mb-6 text-xs leading-relaxed text-[#374151]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3 border-t border-[#E5E7EB] pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F58220] text-xs font-bold text-white">
                    {item.name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1F2937]">{item.name}</h4>
                    <span className="block text-[11px] text-[#6B7280]">{item.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INFRASTRUCTURE SECTION */}
      <section id="infrastructure" className="border-b border-[#E5E7EB] bg-[#F6F7F9] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold tracking-wider text-[#F58220] uppercase">
                Arsitektur &amp; Jaringan
              </span>
              <h2 className="mt-2 mb-4 text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl">
                Infrastruktur Server Kelas Enterprise.
              </h2>
              <p className="mb-6 text-sm leading-relaxed text-[#6B7280]">
                Ditempatkan di datacenter Tier-3 dengan koneksi langsung ke Indonesia Internet
                Exchange (IIX) dan peering internasional untuk akses rendah latensi dari seluruh
                Asia Tenggara.
              </p>

              <div className="mb-8 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#FDEEE2] text-[#F58220]">
                    <i className="bi bi-cpu-fill"></i>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1F2937]">
                      AMD EPYC &amp; Intel Xeon Scalable
                    </h4>
                    <p className="text-xs text-[#6B7280]">
                      Pemrosesan multi-core berkecepatan tinggi dengan isolasi resource CloudLinux
                      OS.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#3B82F6]/15 text-[#3B82F6]">
                    <i className="bi bi-shield-check"></i>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1F2937]">
                      Imunify360 &amp; Anti-DDoS Protection
                    </h4>
                    <p className="text-xs text-[#6B7280]">
                      Pemindaian malware real-time, Web Application Firewall (WAF), dan mitigasi
                      serangan L3/L4/L7.
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href="/status"
                className="inline-flex items-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-5 py-2.5 text-xs font-bold text-[#1F2937] transition-all hover:border-[#F58220] hover:text-[#F58220]"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                Cek Live Status Datacenter &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1F2937]">
                    ðŸ‡®ðŸ‡© Cyber 2 Jakarta (ID-01)
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    4 ms IIX
                  </span>
                </div>
                <p className="mb-4 text-xs leading-relaxed text-[#6B7280]">
                  Lokasi utama untuk target pengunjung Indonesia dengan jalur peering langsung ke
                  ISP lokal.
                </p>
                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[11px] font-semibold text-[#374151]">
                  <span>Web Stack: LiteSpeed Enterprise</span>
                  <span className="text-emerald-600">99.99% Uptime</span>
                </div>
              </div>

              <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1F2937]">
                    ðŸ‡¸ðŸ‡¬ Equinix Singapore (SG-01)
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    18 ms Regional
                  </span>
                </div>
                <p className="mb-4 text-xs leading-relaxed text-[#6B7280]">
                  Hub konektivitas global Asia-Pasifik untuk aplikasi SaaS, API, dan bisnis lintas
                  negara.
                </p>
                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[11px] font-semibold text-[#374151]">
                  <span>Storage: Enterprise RAID-10 NVMe</span>
                  <span className="text-emerald-600">99.98% Uptime</span>
                </div>
              </div>

              <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1F2937]">âš¡ LiteSpeed + LSCache</span>
                  <span className="rounded-full bg-[#FDEEE2] px-2 py-0.5 text-[10px] font-bold text-[#C25E08]">
                    HTTP/3 Ready
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#6B7280]">
                  Akselerasi server-level hingga 5x lebih cepat dibanding Apache standar untuk
                  WordPress dan PHP.
                </p>
              </div>

              <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1F2937]">
                    ðŸ›¡ï¸ Off-Site Daily Backup
                  </span>
                  <span className="rounded-full bg-[#3B82F6]/12 px-2 py-0.5 text-[10px] font-bold text-[#3B82F6]">
                    3x Replikasi
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#6B7280]">
                  Pemulihan file, database, dan akun email mandiri kapan saja langsung dari dasbor
                  cPanel.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="bg-white py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="text-xs font-bold tracking-wider text-[#F58220] uppercase">
              Pertanyaan Umum (FAQ)
            </span>
            <h2 className="mt-2 mb-4 text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl">
              Jawaban untuk Pertanyaan Anda.
            </h2>
            <p className="text-sm leading-relaxed text-[#6B7280]">
              Masih ragu sebelum memesan? Simak beberapa hal yang paling sering ditanyakan pelanggan
              kami.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-md border transition-colors ${
                    isOpen
                      ? "border-[#F58220] bg-[#F9FAFB]"
                      : "border-[#EBECEF] bg-white hover:border-[#D1D5DB]"
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-[#1F2937]">{item.q}</span>
                    <i
                      className={`bi ${
                        isOpen ? "bi-dash-lg text-[#F58220]" : "bi-plus-lg text-[#6B7280]"
                      } shrink-0 text-base`}
                    ></i>
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E5E7EB] px-5 pt-3 pb-4 text-xs leading-relaxed text-[#374151]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
