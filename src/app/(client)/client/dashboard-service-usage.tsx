import { HardDrive } from "lucide-react";
import type { ClientHostingServiceDetail } from "@/types";

const numberFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function DashboardServiceUsage({ service }: { service: ClientHostingServiceDetail }) {
  const disk = service.resources.find((resource) => resource.kind === "disk");
  const inodes = service.resources.find((resource) => resource.kind === "inodes");
  const bandwidth = service.resources.find((resource) => resource.kind === "bandwidth");

  if (!disk) return null;

  return (
    <div className="border-t border-slate-200 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
        <span className="flex items-center gap-1.5 text-slate-500">
          <HardDrive className="h-3.5 w-3.5" />
          Penggunaan Penyimpanan NVMe
        </span>
        <span className="font-semibold text-slate-700 tabular-nums">
          {numberFormatter.format(disk.used)} GB / {numberFormatter.format(disk.limit ?? 0)} GB (
          {disk.usagePercent}%)
        </span>
      </div>
      <progress
        aria-label="Penggunaan penyimpanan NVMe"
        className="mt-2 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-blue-500 [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-blue-500"
        max={100}
        value={disk.usagePercent}
      />
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500">
        <span>
          Inode: {inodes ? numberFormatter.format(inodes.used) : "0"} /{" "}
          {inodes?.limit ? numberFormatter.format(inodes.limit) : "Tak terbatas"}
        </span>
        <span>
          Bandwidth: {bandwidth ? numberFormatter.format(bandwidth.used) : "0"} GB /{" "}
          {bandwidth?.limit === null ? "Unmetered" : `${bandwidth?.limit ?? 0} GB`}
        </span>
      </div>
    </div>
  );
}
