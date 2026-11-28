import { ArrowRight, CheckCircle2, MessageSquareText, Server } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { formatRupiah } from "@/lib/utils";
import { buildWhatsappUrl } from "@/lib/whatsapp";

const ADMIN_WHATSAPP = "6281234567890";

const plans = [
  {
    name: "Starter",
    price: 15000,
    specs: [
      "2 GB Disk NVMe",
      "100 GB Bandwidth",
      "1 Domain · 2 Database MariaDB",
      "SSL Gratis & Pure-FTPd",
    ],
  },
  {
    name: "Bisnis",
    price: 35000,
    best: true,
    specs: [
      "10 GB Disk NVMe",
      "Unlimited Bandwidth",
      "5 Domain · 10 Database MariaDB",
      "OpenLiteSpeed + PowerDNS & Cloudflare NAT",
    ],
  },
  {
    name: "Pro",
    price: 65000,
    specs: [
      "30 GB Disk NVMe",
      "Unlimited Bandwidth",
      "20 Domain · 50 Database MariaDB",
      "PHP 8.3 · Node.js & Golang Runtime",
    ],
  },
];

export default function Page() {
  const vpsWaUrl = buildWhatsappUrl(
    ADMIN_WHATSAPP,
    "Halo Admin CloudNova, saya tertarik memesan VPS Linux LXD / RDP. Mohon info paket dan ketersediaan slot.",
  );

  return (
    <>
      <section className="border-b border-slate-100 bg-gradient-to-b from-blue-50/60 to-white">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center">
          <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            Shared Hosting &amp; VPS LXD Indonesia
          </span>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Hosting cepat CloudNova dengan panel modern
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-500">
            Didukung OpenLiteSpeed, MariaDB, Pure-FTPd, PowerDNS &amp; Cloudflare NAT. Pesan mudah
            via WhatsApp dan terima info login lengkap langsung di chat.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Btn href="#shared-hosting">
              Lihat Paket <ArrowRight className="h-4 w-4" />
            </Btn>
            <Btn href="/login" variant="outline">
              Login Client Area
            </Btn>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" id="shared-hosting">
        <h2 className="text-center text-2xl font-bold text-slate-900">Paket Shared Hosting</h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          Semua paket termasuk SSL gratis, backup berkala &amp; CloudNova Panel.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {plans.map((p) => {
            const waUrl = buildWhatsappUrl(
              ADMIN_WHATSAPP,
              `Halo Admin CloudNova, saya ingin memesan Shared Hosting paket ${p.name} (${formatRupiah(p.price)}/bulan).`,
            );
            return (
              <Card key={p.name} className={`p-6 ${p.best ? "ring-2 ring-blue-500" : ""}`}>
                {p.best && (
                  <span className="mb-2 inline-flex rounded-md bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                    Paling Laris
                  </span>
                )}
                <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                <p className="mt-1 text-2xl font-extrabold text-blue-600 tabular-nums">
                  {formatRupiah(p.price)}
                  <span className="text-sm font-medium text-slate-400"> /bulan</span>
                </p>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {p.specs.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> {s}
                    </li>
                  ))}
                </ul>
                <a
                  className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  href={waUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <MessageSquareText className="h-4 w-4" />
                  Pesan {p.name} via WA
                </a>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20" id="vps">
        <Card className="flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50">
            <Server className="h-7 w-7 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900">VPS Cloud (LXD Linux &amp; RDP)</h3>
            <p className="text-sm text-slate-500">
              Container VPS Ubuntu / AlmaLinux dengan akses root SSH NAT mulai Rp 50.000 / bulan
              atau VM RDP untuk kebutuhan development &amp; bot.
            </p>
          </div>
          <a
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            href={vpsWaUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <MessageSquareText className="h-4 w-4" />
            Pesan VPS via WA
          </a>
        </Card>
      </section>
    </>
  );
}
