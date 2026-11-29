"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../landing-navbar";
import Footer from "../landing-footer";

const PLANS_DATA: Record<
  string,
  { title: string; badge: string; baseMonthly: number; discounts: Record<number, number> }
> = {
  starter: {
    title: "Paket Starter",
    badge: "Pilihan Ekonomis",
    baseMonthly: 25000,
    discounts: { 1: 0, 12: 0.2, 24: 0.3, 48: 0.4 },
  },
  business: {
    title: "Paket Business",
    badge: "Paling Populer",
    baseMonthly: 49000,
    discounts: { 1: 0, 12: 0.2, 24: 0.35, 48: 0.45 },
  },
  professional: {
    title: "Paket Professional",
    badge: "Performa Tinggi",
    baseMonthly: 89000,
    discounts: { 1: 0, 12: 0.2, 24: 0.35, 48: 0.5 },
  },
};

const VALID_COUPONS: Record<string, number> = {
  SEMESTER7: 0.15,
  CLOUDFIRST: 0.2,
  MABA2026: 0.1,
};

function CartContent() {
  const searchParams = useSearchParams();
  const planKey = (searchParams.get("plan") || "business").toLowerCase();
  const initialDomain = searchParams.get("domain") || "";

  const currentPlan = PLANS_DATA[planKey] || PLANS_DATA.business;

  // Form State
  const [duration, setDuration] = useState<number>(12);
  const [domainInput, setDomainInput] = useState<string>(initialDomain);
  const [domainLinked, setDomainLinked] = useState<boolean>(!!initialDomain);
  const [selectedPayment, setSelectedPayment] = useState<string>(
    "QRIS Instan (GoPay, OVO, Dana, ShopeePay)",
  );

  // Customer State
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custEmail, setCustEmail] = useState("");

  // Coupon State
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{ text: string; success: boolean } | null>(null);

  // Calculations
  const discountRate = currentPlan.discounts[duration] || 0;
  const discountedMonthly = currentPlan.baseMonthly * (1 - discountRate);
  const normalSubtotal = currentPlan.baseMonthly * duration;
  let subtotal = discountedMonthly * duration;

  let couponDeduction = 0;
  if (couponDiscount > 0) {
    couponDeduction = subtotal * couponDiscount;
    subtotal -= couponDeduction;
  }

  const tax = subtotal * 0.11;
  const grandTotal = subtotal + tax;
  const normalGrandTotal = normalSubtotal + normalSubtotal * 0.11;
  const totalSavings = normalGrandTotal - grandTotal;

  const formatRupiah = (num: number) => "Rp" + Math.round(num).toLocaleString("id-ID");

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (VALID_COUPONS[code]) {
      setCouponDiscount(VALID_COUPONS[code]);
      setCouponMsg({
        text: `Kupon ${code} berhasil! Diskon ${Math.round(VALID_COUPONS[code] * 100)}% diterapkan.`,
        success: true,
      });
    } else {
      setCouponMsg({ text: "Kupon tidak valid atau kedaluwarsa.", success: false });
    }
  };

  const handleCheckoutWA = () => {
    const domainText = domainInput.trim() || "- (Belum ditentukan)";
    const name = custName.trim() || "Pelanggan";
    const phone = custPhone.trim() || "-";
    const email = custEmail.trim() || "-";

    const msg =
      `*PESANAN BARU CLOUDNOVA HOSTING (NEXT.JS APP)*\n` +
      `---------------------------------------\n` +
      `*Paket:* ${currentPlan.title}\n` +
      `*Durasi:* ${duration} Bulan\n` +
      `*Nama Domain:* ${domainText}\n` +
      `*Metode Bayar:* ${selectedPayment}\n` +
      (couponDiscount > 0
        ? `*Kupon Promo:* ${couponCode.toUpperCase()} (-${Math.round(couponDiscount * 100)}%)\n`
        : "") +
      `*Total Tagihan:* ${formatRupiah(grandTotal)} (Termasuk PPN 11%)\n` +
      `---------------------------------------\n` +
      `*Data Pemesan:*\n` +
      `- Nama: ${name}\n` +
      `- No WA: ${phone}\n` +
      `- Email: ${email}\n\n` +
      `Halo tim CloudNova, saya ingin menyelesaikan pemesanan ini. Mohon panduan instruksi pembayarannya. Terima kasih!`;

    window.open(`https://wa.me/628996217895?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      {/* Top Banner Alert */}
      <div className="mb-8 rounded-md border border-[#F58220]/30 bg-[#FDEEE2] p-3.5 text-center text-xs font-semibold text-[#C25E08] sm:text-sm">
        âœ¨ Promo Spesial Hosting CloudNova telah diterapkan. Selesaikan pesanan Anda hari ini!
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Configuration */}
        <div className="space-y-6 lg:col-span-7">
          <h1 className="text-2xl font-extrabold text-[#1F2937]">Keranjang Anda</h1>

          {/* Hosting Package Card */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="mb-6 flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#FDEEE2] text-xl text-[#F58220]">
                  <i className="bi bi-hdd-network-fill"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1F2937]">{currentPlan.title}</h3>
                  <span className="text-xs text-[#6B7280]">Cloud Web Hosting &amp; Domain</span>
                </div>
              </div>
              <span className="rounded-full bg-[#FDEEE2] px-3 py-1 text-xs font-bold text-[#C25E08]">
                {currentPlan.badge}
              </span>
            </div>

            {/* Duration Selector */}
            <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-md border border-[#EBECEF] bg-[#F9FAFB] p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#374151]">Durasi Sewa:</span>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-bold text-[#1F2937] focus:border-[#F58220] focus:outline-none"
                >
                  <option value={1}>1 Bulan</option>
                  <option value={12}>12 Bulan (1 Tahun)</option>
                  <option value={24}>24 Bulan (2 Tahun)</option>
                  <option value={48}>48 Bulan (4 Tahun)</option>
                </select>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-2">
                  {discountRate > 0 && (
                    <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
                      Hemat {Math.round(discountRate * 100)}%
                    </span>
                  )}
                  <strong className="text-xl font-extrabold text-[#1F2937]">
                    {formatRupiah(discountedMonthly)}
                  </strong>
                  <span className="text-xs text-[#6B7280]">/bln</span>
                </div>
                <span className="mt-0.5 block text-[10px] text-[#6B7280]">
                  Harga normal {formatRupiah(currentPlan.baseMonthly)}/bln
                </span>
              </div>
            </div>

            {/* Perks */}
            <ul className="space-y-2.5 text-xs text-[#374151]">
              <li className="flex items-center gap-2">
                <i className="bi bi-check-circle-fill text-emerald-600"></i> Termasuk domain gratis
                untuk sewa 1 tahun ke atas
              </li>
              <li className="flex items-center gap-2">
                <i className="bi bi-check-circle-fill text-emerald-600"></i> Sertifikat SSL gratis
                seumur hidup
              </li>
              <li className="flex items-center gap-2">
                <i className="bi bi-check-circle-fill text-emerald-600"></i> Akses cPanel &amp;
                backup berkala otomatis
              </li>
            </ul>
          </div>

          {/* Domain Selection Card */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <h4 className="mb-1 flex items-center gap-2 text-base font-bold text-[#1F2937]">
              <i className="bi bi-globe text-[#3B82F6]"></i> Tentukan Nama Domain Anda
            </h4>
            <p className="mb-4 text-xs text-[#6B7280]">
              Gratis pendaftaran domain (.com, .id, dll) bila memilih durasi 12 bulan ke atas.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={domainInput}
                onChange={(e) => {
                  setDomainInput(e.target.value);
                  setDomainLinked(false);
                }}
                placeholder="contoh: websitekeren.com"
                className="flex-1 rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-4 py-2.5 text-xs text-[#1F2937] placeholder-[#6B7280] focus:border-[#F58220] focus:bg-white focus:outline-none"
              />
              <button
                onClick={() => setDomainLinked(true)}
                className="shrink-0 cursor-pointer rounded-md bg-[#F58220] px-5 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#E06D0B]"
              >
                Pasang Domain
              </button>
            </div>
            {domainLinked && domainInput && (
              <span className="mt-2.5 block text-xs font-semibold text-emerald-600">
                âœ“ Domain {domainInput} berhasil dikaitkan ke pesanan!
              </span>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <h4 className="mb-1 flex items-center gap-2 text-base font-bold text-[#1F2937]">
              <i className="bi bi-credit-card-2-front-fill text-[#8B5CF6]"></i> Pilih Metode
              Pembayaran
            </h4>
            <p className="mb-4 text-xs text-[#6B7280]">
              Konfirmasi pembayaran instan dan aktivasi otomatis.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                {
                  name: "QRIS Instan (GoPay, OVO, Dana, ShopeePay)",
                  label: "QRIS Instan",
                  sub: "Semua E-Wallet",
                  icon: "bi-qr-code-scan",
                },
                {
                  name: "BCA Virtual Account",
                  label: "BCA VA",
                  sub: "Otomatis 24 Jam",
                  icon: "bi-bank",
                },
                {
                  name: "Mandiri Virtual Account",
                  label: "Mandiri VA",
                  sub: "Otomatis 24 Jam",
                  icon: "bi-building",
                },
                {
                  name: "BRI / BNI Virtual Account",
                  label: "BRI / BNI VA",
                  sub: "Virtual Account",
                  icon: "bi-wallet2",
                },
                {
                  name: "Transfer Bank Manual",
                  label: "Transfer Manual",
                  sub: "Konfirmasi WA",
                  icon: "bi-cash-stack",
                },
              ].map((m) => (
                <div
                  key={m.name}
                  onClick={() => setSelectedPayment(m.name)}
                  className={`cursor-pointer rounded-md border p-3.5 text-center transition-all ${
                    selectedPayment === m.name
                      ? "border-[#F58220] bg-[#FDEEE2]/70 shadow-2xs"
                      : "border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#F58220]/50"
                  }`}
                >
                  <i
                    className={`bi ${m.icon} mb-1.5 block text-xl ${
                      selectedPayment === m.name ? "text-[#F58220]" : "text-[#6B7280]"
                    }`}
                  ></i>
                  <span className="block text-xs font-bold text-[#1F2937]">{m.label}</span>
                  <span className="text-[10px] text-[#6B7280]">{m.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Form */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <h4 className="mb-4 flex items-center gap-2 text-base font-bold text-[#1F2937]">
              <i className="bi bi-person-lines-fill text-[#14B8A6]"></i> Informasi Kontak Pemesan
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-xs text-[#1F2937] placeholder-[#6B7280] focus:border-[#F58220] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  placeholder="0812xxxxxxx"
                  className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-xs text-[#1F2937] placeholder-[#6B7280] focus:border-[#F58220] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  Email (Untuk Pengiriman cPanel)
                </label>
                <input
                  type="email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-xs text-[#1F2937] placeholder-[#6B7280] focus:border-[#F58220] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Order Summary */}
        <div className="sticky top-28 lg:col-span-5">
          <div className="rounded-md border border-[#EBECEF] bg-white p-7 shadow-[0_8px_24px_rgba(31,41,55,0.06)]">
            <h3 className="mb-5 border-b border-[#E5E7EB] pb-3 text-lg font-bold text-[#1F2937]">
              Ringkasan Pesanan
            </h3>

            {/* Coupon Box */}
            <div className="mb-5 border-b border-[#E5E7EB] pb-5">
              <button
                onClick={() => setCouponOpen(!couponOpen)}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#F58220] hover:text-[#E06D0B]"
              >
                <i className="bi bi-ticket-perforated"></i> Punya Kode Kupon Promo?
              </button>
              {couponOpen && (
                <div className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="contoh: SEMESTER7"
                      className="flex-1 rounded-md border border-[#D1D5DB] bg-[#F9FAFB] px-3 py-2 text-xs text-[#1F2937] uppercase focus:border-[#F58220] focus:bg-white focus:outline-none"
                    />
                    <button
                      onClick={applyCoupon}
                      className="cursor-pointer rounded-md bg-[#1F2937] px-3.5 py-2 text-xs font-bold text-white transition-all hover:bg-[#374151]"
                    >
                      Terapkan
                    </button>
                  </div>
                  {couponMsg && (
                    <span
                      className={`block text-[11px] font-semibold ${
                        couponMsg.success ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {couponMsg.text}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Summary Lines */}
            <div className="mb-6 space-y-3 text-xs">
              <div className="flex justify-between text-[#374151]">
                <span>{currentPlan.title}</span>
                <span className="font-bold text-[#1F2937]">
                  {formatRupiah(discountedMonthly * duration)}
                </span>
              </div>
              <div className="flex justify-between text-[#374151]">
                <span>Durasi Sewa</span>
                <span className="font-bold text-[#1F2937]">{duration} Bulan</span>
              </div>
              <div className="flex justify-between text-[#374151]">
                <span>Metode Pembayaran</span>
                <span className="font-semibold text-[#F58220]">
                  {selectedPayment.split(" ")[0]}
                </span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>Diskon Kupon Promo ({couponCode.toUpperCase()})</span>
                  <span>-{formatRupiah(couponDeduction)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-emerald-600">
                <span>Registrasi Domain (1 Tahun)</span>
                <span>{duration >= 12 ? "Rp0 (Gratis Promo)" : "Rp150.000"}</span>
              </div>
              <div className="flex justify-between font-semibold text-emerald-600">
                <span>Sertifikat SSL Premium</span>
                <span>Rp0 (Gratis)</span>
              </div>
              <div className="my-3 h-px w-full bg-[#E5E7EB]"></div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Pajak PPN (11%)</span>
                <span>{formatRupiah(tax)}</span>
              </div>
            </div>

            {/* Total */}
            <div className="mb-4 flex items-baseline justify-between">
              <span className="text-sm font-bold text-[#1F2937]">Total Pembayaran:</span>
              <div className="text-right">
                {totalSavings > 0 && (
                  <span className="block text-xs text-[#6B7280] line-through">
                    {formatRupiah(normalGrandTotal)}
                  </span>
                )}
                <span className="text-2xl font-extrabold text-[#F58220]">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>

            {totalSavings > 0 && (
              <div className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 p-2.5 text-center text-xs font-bold text-emerald-800">
                ðŸŽ‰ Anda hemat {formatRupiah(totalSavings)} hari ini!
              </div>
            )}

            {/* CTA Button */}
            <button
              onClick={handleCheckoutWA}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F58220] py-3.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#E06D0B]"
            >
              Lanjutkan ke WhatsApp <i className="bi bi-arrow-right text-base"></i>
            </button>

            <span className="mt-4 block text-center text-[11px] text-[#6B7280]">
              <i className="bi bi-shield-check me-1 text-emerald-600"></i> Garansi 30 Hari Uang
              Kembali &bull; Aman &amp; Terpercaya
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#1F2937]">
      <Navbar />
      <Suspense
        fallback={<div className="py-40 text-center text-[#1F2937]">Memuat Keranjang...</div>}
      >
        <CartContent />
      </Suspense>
      <Footer />
    </div>
  );
}
