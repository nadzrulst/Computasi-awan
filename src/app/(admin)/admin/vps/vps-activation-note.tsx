import { Info } from "lucide-react";

export function VpsActivationNote() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="leading-relaxed">
        <strong className="mr-1">Aktivasi manual.</strong>
        Setelah pelanggan membayar, admin membuat user RDP di server lalu mengirim IP, username, dan
        password dari menu Pesanan VPS RDP. Kuota slot menjaga agar pesanan tidak melebihi kapasitas
        server.
      </p>
    </div>
  );
}
