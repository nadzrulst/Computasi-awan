import Navbar from "../landing-navbar";
import Footer from "../landing-footer";

export default function StatusPage() {
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#1F2937]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pt-36 pb-24 sm:px-6 lg:px-8">
        {/* Overall Status Banner */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 rounded-lg border border-[#EBECEF] bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)] md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-3xl text-emerald-600">
              <i className="bi bi-check-circle-fill"></i>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#1F2937]">
                Semua Sistem Beroperasi Normal
              </h1>
              <p className="mt-1 text-xs text-[#6B7280]">
                Pemantauan real-time infrastruktur jaringan CloudNova Hosting (Next.js Node)
              </p>
            </div>
          </div>
          <div className="text-left md:text-right">
            <span className="block text-3xl font-extrabold text-emerald-600">99.98%</span>
            <span className="text-xs text-[#6B7280]">Rata-rata Uptime 90 Hari</span>
          </div>
        </div>

        {/* Datacenter Nodes Grid */}
        <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-[#1F2937]">
          <i className="bi bi-hdd-rack-fill text-[#F58220]"></i> Status Node Datacenter
        </h2>

        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Node Jakarta */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-[#F58220]">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <span className="text-sm font-bold text-[#1F2937]">
                ðŸ‡®ðŸ‡© Node ID-01 (Cyber 2 Jakarta)
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Normal
              </span>
            </div>
            <div className="space-y-2 text-xs text-[#374151]">
              <div className="flex justify-between">
                <span>Latensi IIX:</span>
                <strong className="text-emerald-600">4 ms</strong>
              </div>
              <div className="flex justify-between">
                <span>Beban CPU:</span>
                <strong className="text-[#1F2937]">16%</strong>
              </div>
              <div className="flex justify-between">
                <span>RAM Usage:</span>
                <strong className="text-[#1F2937]">32% Optimal</strong>
              </div>
            </div>
            <div className="mt-5 flex h-4 gap-1">
              {Array.from({ length: 18 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-xs bg-emerald-500 transition-colors hover:bg-emerald-600"
                  title="100% Uptime"
                ></div>
              ))}
            </div>
          </div>

          {/* Node Singapore */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-[#F58220]">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <span className="text-sm font-bold text-[#1F2937]">
                ðŸ‡¸ðŸ‡¬ Node SG-01 (Equinix SG)
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Normal
              </span>
            </div>
            <div className="space-y-2 text-xs text-[#374151]">
              <div className="flex justify-between">
                <span>Latensi Regional:</span>
                <strong className="text-emerald-600">18 ms</strong>
              </div>
              <div className="flex justify-between">
                <span>Beban CPU:</span>
                <strong className="text-[#1F2937]">21%</strong>
              </div>
              <div className="flex justify-between">
                <span>RAM Usage:</span>
                <strong className="text-[#1F2937]">40% Optimal</strong>
              </div>
            </div>
            <div className="mt-5 flex h-4 gap-1">
              {Array.from({ length: 18 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-xs bg-emerald-500 transition-colors hover:bg-emerald-600"
                  title="100% Uptime"
                ></div>
              ))}
            </div>
          </div>

          {/* Node Backup */}
          <div className="rounded-md border border-[#EBECEF] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:border-[#F58220]">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <span className="text-sm font-bold text-[#1F2937]">ðŸ›¡ï¸ Cloud Storage Backup</span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Synced
              </span>
            </div>
            <div className="space-y-2 text-xs text-[#374151]">
              <div className="flex justify-between">
                <span>Snapshot Integrity:</span>
                <strong className="text-emerald-600">100% Passed</strong>
              </div>
              <div className="flex justify-between">
                <span>Pola Backup:</span>
                <strong className="text-[#1F2937]">Otomatis Harian</strong>
              </div>
              <div className="flex justify-between">
                <span>Redundansi:</span>
                <strong className="text-[#1F2937]">3x Replikasi</strong>
              </div>
            </div>
            <div className="mt-5 flex h-4 gap-1">
              {Array.from({ length: 18 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-xs bg-emerald-500 transition-colors hover:bg-emerald-600"
                  title="100% Uptime"
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* System Services Component List */}
        <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-[#1F2937]">
          <i className="bi bi-cpu-fill text-[#8B5CF6]"></i> Komponen Layanan Hosting
        </h2>

        <div className="divide-y divide-[#EBECEF] overflow-hidden rounded-md border border-[#EBECEF] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {[
            {
              title: "LiteSpeed Web Server Cluster",
              desc: "Penanganan request HTTP/HTTPS dan cache akselerasi website",
              status: "Operational",
            },
            {
              title: "MySQL / MariaDB Database Engine",
              desc: "Cluster database untuk WordPress, CMS, dan aplikasi web",
              status: "Operational",
            },
            {
              title: "cPanel & Cloud Control Panel",
              desc: "Dasbor antarmuka kelola domain, file, dan DNS",
              status: "Operational",
            },
            {
              title: "Mail Server (SMTP / IMAP / Webmail)",
              desc: "Layanan pengiriman & penerimaan email bisnis",
              status: "Operational",
            },
            {
              title: "AutoSSL Certificate Provider",
              desc: "Penerbitan otomatis sertifikat TLS/HTTPS",
              status: "Operational",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[#F9FAFB]"
            >
              <div>
                <h4 className="text-sm font-bold text-[#1F2937]">{item.title}</h4>
                <p className="mt-0.5 text-xs text-[#6B7280]">{item.desc}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span> {item.status}
              </span>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
