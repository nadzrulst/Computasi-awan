import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-white pt-16 pb-12 text-sm text-[#6B7280]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Info */}
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#1F2937]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F58220] text-white shadow-xs">
                <i className="bi bi-cloud-fill text-lg"></i>
              </span>
              CloudNova<span className="text-[#F58220]">.</span>
            </Link>
            <p className="mb-5 max-w-sm text-xs leading-relaxed text-[#6B7280]">
              Solusi web hosting berperforma tinggi untuk membantu website Anda berjalan optimal,
              cepat, dan aman sepanjang waktu.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/628996217895"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F6F7F9] text-[#4B5563] transition-colors hover:border-[#F58220] hover:bg-[#F58220] hover:text-white"
                aria-label="WhatsApp"
              >
                <i className="bi bi-whatsapp"></i>
              </a>
              <a
                href="mailto:support@cloudnova.id"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F6F7F9] text-[#4B5563] transition-colors hover:border-[#F58220] hover:bg-[#F58220] hover:text-white"
                aria-label="Email"
              >
                <i className="bi bi-envelope"></i>
              </a>
            </div>
          </div>

          {/* Quick Nav */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-[#1F2937]">Navigasi Halaman</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/#home" className="transition-colors hover:text-[#F58220]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#features" className="transition-colors hover:text-[#F58220]">
                  Fitur Layanan
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="transition-colors hover:text-[#F58220]">
                  Paket &amp; Harga
                </Link>
              </li>
              <li>
                <Link href="/#testimonials" className="transition-colors hover:text-[#F58220]">
                  Testimoni Klien
                </Link>
              </li>
              <li>
                <Link
                  href="/status"
                  className="font-medium text-emerald-600 transition-colors hover:text-emerald-700"
                >
                  Uptime &amp; Status Server
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="transition-colors hover:text-[#F58220]">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-[#1F2937]">Ketentuan &amp; Privasi</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/tos" className="transition-colors hover:text-[#F58220]">
                  Syarat &amp; Ketentuan (ToS)
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-[#F58220]">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/cart?plan=business" className="transition-colors hover:text-[#F58220]">
                  Formulir Checkout
                </Link>
              </li>
              <li>
                <span className="text-[#6B7280]">SLA 99.9% Uptime Guarantee</span>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-[#1F2937]">Pusat Bantuan</h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2">
                <i className="bi bi-whatsapp text-[#F58220]"></i>
                <a
                  href="https://wa.me/628996217895"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#F58220]"
                >
                  +62 899-6217-895 (CS Aktif)
                </a>
              </li>
              <li className="flex items-center gap-2">
                <i className="bi bi-envelope text-[#F58220]"></i>
                <a
                  href="mailto:support@cloudnova.id"
                  className="transition-colors hover:text-[#F58220]"
                >
                  support@cloudnova.id
                </a>
              </li>
              <li className="flex items-center gap-2 text-[#6B7280]">
                <i className="bi bi-clock text-[#F58220]"></i>
                <span>Senin - Sabtu, 09:00 - 21:00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EBECEF] pt-8 text-xs text-[#6B7280] sm:flex-row">
          <p>&copy; 2026 CloudNova Hosting. All rights reserved.</p>
          <p>Dibuat untuk tugas Capstone &amp; Rintisan Web Hosting Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
