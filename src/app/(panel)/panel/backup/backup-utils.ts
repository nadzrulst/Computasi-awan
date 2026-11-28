import type { BackupSnapshot } from "@/types";

export type BackupFilterType = "all" | "daily" | "weekly";

export const BACKUP_SNAPSHOTS: BackupSnapshot[] = [
  {
    id: "snap-1",
    label: "24 Nov 2026 — 02:00 UTC",
    scheduleType: "daily",
    scope: "Akun Penuh (Files + DB)",
    archiveSize: "1,48 GB",
    status: "ready",
  },
  {
    id: "snap-2",
    label: "23 Nov 2026 — 02:00 UTC",
    scheduleType: "daily",
    scope: "Akun Penuh (Files + DB)",
    archiveSize: "1,47 GB",
    status: "ready",
  },
  {
    id: "snap-3",
    label: "22 Nov 2026 — 02:00 UTC",
    scheduleType: "weekly",
    scope: "Akun Penuh + Email",
    archiveSize: "1,82 GB",
    status: "ready",
  },
  {
    id: "snap-4",
    label: "15 Nov 2026 — 02:00 UTC",
    scheduleType: "weekly",
    scope: "Akun Penuh + Email",
    archiveSize: "1,79 GB",
    status: "ready",
  },
];
