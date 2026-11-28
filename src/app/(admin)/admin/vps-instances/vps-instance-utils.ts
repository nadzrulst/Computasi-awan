import type { AdminVpsInstance, AdminVpsInstanceStatus, AdminVpsRuntimeType } from "@/types";

export type VpsInstanceFilter = "all" | AdminVpsInstanceStatus;

export const HOST_SERVER_CAPACITY = {
  hostname: "ubuntu-server-01",
  vcpuTotal: 6,
  ramGbTotal: 12,
  diskGbTotal: 120,
  publicIp: "103.147.22.45",
} as const;

export const VPS_INSTANCE_STATUS_BADGE: Record<AdminVpsInstanceStatus, string> = {
  running: "Aktif",
  stopped: "Nonaktif",
  suspended: "Ditangguhkan",
  expired: "Kedaluwarsa",
};

export const VPS_INSTANCE_STATUS_TEXT: Record<AdminVpsInstanceStatus, string> = {
  running: "Berjalan",
  stopped: "Dihentikan",
  suspended: "Ditangguhkan",
  expired: "Kedaluwarsa",
};

export const VPS_INSTANCE_FILTER_TABS: ReadonlyArray<{
  value: VpsInstanceFilter;
  label: string;
}> = [
  { value: "all", label: "Semua" },
  { value: "running", label: "Berjalan" },
  { value: "stopped", label: "Dihentikan" },
  { value: "suspended", label: "Ditangguhkan" },
  { value: "expired", label: "Kedaluwarsa" },
];

export const VPS_OS_PRESETS: ReadonlyArray<{
  value: string;
  label: string;
  imageRef: string;
  runtimeType: AdminVpsRuntimeType;
}> = [
  {
    value: "Ubuntu 22.04 LTS",
    label: "Ubuntu 22.04 LTS (LXD Container — SSH)",
    imageRef: "ubuntu:22.04",
    runtimeType: "lxd_linux",
  },
  {
    value: "Ubuntu 24.04 LTS",
    label: "Ubuntu 24.04 LTS (LXD Container — SSH)",
    imageRef: "ubuntu:24.04",
    runtimeType: "lxd_linux",
  },
  {
    value: "AlmaLinux 9",
    label: "AlmaLinux 9 (LXD Container — SSH)",
    imageRef: "images:almalinux/9",
    runtimeType: "lxd_linux",
  },
  {
    value: "Debian 12",
    label: "Debian 12 (LXD Container — SSH)",
    imageRef: "images:debian/12",
    runtimeType: "lxd_linux",
  },
  {
    value: "Windows Server 2022",
    label: "Windows Server 2022 (VM — RDP)",
    imageRef: "vm:win2022",
    runtimeType: "vm_windows_rdp",
  },
];

export const VPS_EXTEND_PRESETS = [1, 3, 6, 12] as const;

export const VPS_SUSPEND_REASONS = [
  { value: "overdue", label: "Belum perpanjang pembayaran via WA" },
  { value: "abuse", label: "Pelanggaran Resource / CPU Mining / DDoS" },
  { value: "customer_request", label: "Permintaan Pelanggan Sendiri" },
] as const;

export type VpsSuspendReason = (typeof VPS_SUSPEND_REASONS)[number]["value"];

export function getDaysUntilVpsDue(dueAt: string, referenceDate: string): number {
  const dueMs = new Date(`${dueAt}T00:00:00`).getTime();
  const refMs = new Date(`${referenceDate}T00:00:00`).getTime();
  return Math.round((dueMs - refMs) / 86_400_000);
}

export function getVpsInstanceStatus(
  instance: AdminVpsInstance,
  referenceDate: string,
): AdminVpsInstanceStatus {
  if (instance.isSuspended) return "suspended";
  if (getDaysUntilVpsDue(instance.dueAt, referenceDate) < 0) return "expired";
  return instance.powerState === "running" ? "running" : "stopped";
}

export function getUsageRatio(used: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.min(100, Math.round((used / limit) * 100));
}

export function addMonthsToVpsDate(isoDate: string, months: number): string {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

export function buildLxdProvisionPreview({
  containerName,
  osImage,
  vcpuLimit,
  ramGbLimit,
  diskGbLimit,
  natPort,
  username,
}: {
  containerName: string;
  osImage: string;
  vcpuLimit: number;
  ramGbLimit: number;
  diskGbLimit: number;
  natPort: number;
  username: string;
}): string {
  const preset = VPS_OS_PRESETS.find((item) => item.value === osImage) ?? VPS_OS_PRESETS[0];
  const safeName = containerName.trim() || "vps-client01";
  const safeUser = username.trim() || "user_vps";

  if (preset.runtimeType === "vm_windows_rdp") {
    return [
      `lxc launch ${preset.imageRef} ${safeName} --vm`,
      `lxc config set ${safeName} limits.cpu ${vcpuLimit}`,
      `lxc config set ${safeName} limits.memory ${ramGbLimit}GB`,
      `lxc config device override ${safeName} root size=${diskGbLimit}GB`,
      `lxc config device add ${safeName} rdp-nat proxy listen=tcp:0.0.0.0:${natPort} connect=tcp:127.0.0.1:3389`,
    ].join("\n");
  }

  return [
    `lxc launch ${preset.imageRef} ${safeName}`,
    `lxc config set ${safeName} limits.cpu ${vcpuLimit}`,
    `lxc config set ${safeName} limits.memory ${ramGbLimit}GB`,
    `lxc config device override ${safeName} root size=${diskGbLimit}GB`,
    `lxc config device add ${safeName} ssh-nat proxy listen=tcp:0.0.0.0:${natPort} connect=tcp:127.0.0.1:22`,
    `lxc exec ${safeName} -- adduser --gecos "" ${safeUser} && usermod -aG sudo ${safeUser}`,
  ].join("\n");
}
