import type {
  ServerHostDetail,
  ServerInfoPageData,
  ServerPhpDirective,
  ServerPhpVersion,
  ServerResourceMetric,
} from "@/types";

export const SERVER_TAB_OPTIONS = [
  { key: "hosting", label: "Hosting Account" },
  { key: "server", label: "Server Details" },
  { key: "resources", label: "Resource Usage" },
  { key: "php", label: "PHP Configuration" },
] as const;

export const SERVER_RESOURCES: ServerResourceMetric[] = [
  {
    id: "cpu",
    label: "CPU Usage",
    icon: "cpu",
    badge: "2 vCPU",
    value: "18%",
    detail: "0.36 / 2.00 vCPU",
    percent: 18,
    barColor: "bg-amber-500",
    statusLabel: "Normal Load",
    statusVariant: "emerald",
    footnote: "Capping: None",
  },
  {
    id: "ram",
    label: "Physical Memory",
    icon: "memory",
    badge: "RAM",
    value: "640 MB",
    detail: "of 2.00 GB (32%)",
    percent: 32,
    barColor: "bg-blue-500",
    statusLabel: "Optimal",
    statusVariant: "emerald",
    footnote: "1.36 GB Free",
  },
  {
    id: "disk",
    label: "Disk Space (NVMe)",
    icon: "disk",
    badge: "10 GB Cap",
    value: "1.42 GB",
    detail: "of 10.00 GB (14.2%)",
    percent: 14.2,
    barColor: "bg-slate-500",
    statusLabel: "8.58 GB Available",
    statusVariant: "slate",
    footnote: "RAID-10",
  },
  {
    id: "inodes",
    label: "Inodes (Files)",
    icon: "files",
    badge: "Quota",
    value: "28,410",
    detail: "of 250,000 (11.3%)",
    percent: 11.3,
    barColor: "bg-blue-700",
    statusLabel: "Healthy State",
    statusVariant: "emerald",
    footnote: "221,590 left",
  },
];

export const SERVER_HOST_DETAILS: ServerHostDetail[] = [
  {
    label: "System Hostname",
    value: "srv04.ccapal-cloud.net",
    copyable: true,
  },
  {
    label: "Dedicated/Shared IPv4",
    value: "103.145.22.88",
    copyable: true,
  },
  {
    label: "Operating System",
    value: "AlmaLinux 9.4 (x86_64)",
    extraBadge: "Kernel 5.14",
  },
  {
    label: "Web Server Daemon",
    value: "LiteSpeed Enterprise / Apache 2.4.62",
    statusDot: true,
  },
  {
    label: "Database Engine",
    value: "MariaDB 10.11.8 (LTS InnoDB)",
  },
  {
    label: "Cumulative Uptime",
    value: "99.99% (142 hari, 6 jam)",
  },
];

export const SERVER_PHP_VERSIONS: ServerPhpVersion[] = [
  { label: "PHP 8.3.12 (Recommended)", value: "8.3" },
  { label: "PHP 8.2.24 (Stable)", value: "8.2" },
  { label: "PHP 8.1.30 (Legacy)", value: "8.1" },
  { label: "PHP 8.4-RC (Development)", value: "8.4" },
];

export const SERVER_PHP_DIRECTIVES: ServerPhpDirective[] = [
  { name: "memory_limit", value: "512 MB" },
  { name: "upload_max_filesize", value: "128 MB" },
  { name: "post_max_size", value: "128 MB" },
  { name: "max_execution_time", value: "300s" },
  { name: "Zend OPcache", value: "Active (JIT Enabled)", isActive: true },
];

export const SERVER_INFO_DATA: ServerInfoPageData = {
  clusterLabel: "Operational · Cluster US-East (srv04)",
  nodeLabel: "srv04",
  loadAvg: "0.42, 0.38, 0.31",
  resources: SERVER_RESOURCES,
  hostDetails: SERVER_HOST_DETAILS,
  phpVersions: SERVER_PHP_VERSIONS,
  phpDirectives: SERVER_PHP_DIRECTIVES,
  phpEngine: "lsphp83 (FastCGI)",
  dataCenter: "Equinix NY4 (Secaucus, NJ)",
  loadedModules: 64,
};
