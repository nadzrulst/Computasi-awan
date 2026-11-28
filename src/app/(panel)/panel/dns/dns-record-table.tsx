import { Copy, Pencil, Trash2, Waypoints } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui";
import { Button } from "@/components/ui/button";
import type { PanelDnsRecord } from "@/types";

export function DnsRecordTable({
  records,
  domain,
  onCopy,
  onEdit,
  onDelete,
}: {
  records: PanelDnsRecord[];
  domain: string;
  onCopy: (label: string, value: string) => void;
  onEdit: (record: PanelDnsRecord) => void;
  onDelete: (record: PanelDnsRecord) => void;
}) {
  if (records.length === 0) {
    return (
      <EmptyState
        icon={Waypoints}
        title="Tidak ada DNS record yang cocok"
        desc="Ubah filter pencarian atau tambahkan DNS record baru untuk domain ini."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-3 font-semibold">Tipe</th>
            <th className="px-5 py-3 font-semibold">Host / Name</th>
            <th className="px-5 py-3 font-semibold">Content</th>
            <th className="px-5 py-3 font-semibold">TTL</th>
            <th className="px-5 py-3 font-semibold">Proxy CF</th>
            <th className="px-5 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {records.map((record) => {
            const fqdn = record.name === "@" ? domain : `${record.name}.${domain}`;
            return (
              <tr key={record.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 ring-1 ring-blue-600/20">
                    {record.type}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <p className="font-mono text-xs font-semibold text-slate-900">{record.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">{fqdn}</p>
                </td>
                <td className="max-w-xs px-5 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <code className="truncate font-mono text-xs text-slate-800">
                      {record.priority !== undefined ? `[${record.priority}] ` : ""}
                      {record.content}
                    </code>
                    <Button
                      aria-label={`Salin konten record ${record.name}`}
                      className="h-7 w-7 shrink-0 p-0"
                      onClick={() => onCopy(`Record ${record.type}`, record.content)}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums">
                  {record.ttl}s
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <Badge status={record.proxied ? "Diproses" : "Nonaktif"}>
                    {record.proxied ? "Proxied" : "DNS Only"}
                  </Badge>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1.5">
                    <Button
                      aria-label={`Edit record ${record.name}`}
                      onClick={() => onEdit(record)}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      aria-label={`Hapus record ${record.name}`}
                      className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                      onClick={() => onDelete(record)}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
