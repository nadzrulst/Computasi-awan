// Tipe data API — disusun mengikuti skema DB yang kita desain.
// Backend Go nanti harus mengembalikan bentuk yang sama.

export type Role = "admin" | "client";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  status: "active" | "suspended";
  createdAt: string;
}

export interface Product {
  id: number;
  type: "shared_hosting" | "vps_rdp";
  name: string; // "Bronze", "Silver", "Large", "VPS Medium"...
  specs: { vcore?: number; ramMb?: number; diskMb?: number; bwGb?: number };
  priceMonthly: number;
  isActive: boolean;
}

export interface AdminSharedHostingPackage {
  id: number;
  code: string;
  name: string;
  priceMonthly: number;
  annualDiscountPercent: number;
  diskGb: number;
  bandwidth: "10 GB" | "50 GB" | "100 GB" | "250 GB" | "Unlimited";
  domains: number;
  emailAccounts: number;
  databases: number;
  phpVersion: "7.4" | "8.1" | "8.2" | "8.3";
  isActive: boolean;
  accountCount: number;
  isPopular: boolean;
  description: string;
}

export type AdminVpsBandwidth = "100 Mbps" | "200 Mbps" | "1 Gbps" | "2.5 Gbps";
export type AdminVpsOperatingSystem =
  | "Windows Server 2022 Datacenter"
  | "Windows Server 2019 Datacenter"
  | "Windows 11 Pro Enterprise"
  | "Windows 10 Pro 64-bit";
export type AdminVpsLocation = "Jakarta, ID" | "Singapore, SG" | "Surabaya, ID";
export type AdminVpsIpAllocation = "ipv4-dedicated" | "ipv4-shared";

export interface AdminVpsPackage {
  id: number;
  code: string;
  name: string;
  priceMonthly: number;
  vcpu: number;
  ramGb: number;
  storageGb: number;
  bandwidth: AdminVpsBandwidth;
  operatingSystem: AdminVpsOperatingSystem;
  location: AdminVpsLocation;
  publicIpAllocation: AdminVpsIpAllocation;
  slotLimit: number;
  activeVpsCount: number;
  isActive: boolean;
  isPopular: boolean;
  catalogBadge: string;
  customerNote: string;
}

export interface AdminVpsDashboardData {
  packages: AdminVpsPackage[];
  pendingActivationCount: number;
}

export type VoucherDiscountType = "percent" | "fixed";
export type VoucherScope = "all" | "shared_hosting" | "vps_rdp";
export type VoucherStatus = "active" | "exhausted" | "expired" | "inactive";

export type AdminCustomerStatus = "active" | "suspended";

export interface AdminCustomerHostingService {
  domain: string;
  packageName: string;
  monthlyPrice: number;
  serverName?: string;
  renewsAt?: string;
}

export interface AdminCustomerVpsOrder {
  orderCode: string;
  packageName: string;
  total: number;
  status: "active" | "pending";
  osName?: string;
  ipAddress?: string;
}

export interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  joinedAt: string;
  status: AdminCustomerStatus;
  hostingServices: AdminCustomerHostingService[];
  vpsOrders: AdminCustomerVpsOrder[];
}

export type AdminHostingAccountStatus = "active" | "suspended" | "expired";
export type AdminHostingPackageTier = "Starter" | "Bisnis" | "Pro";

export interface AdminHostingAccount {
  id: number;
  domain: string;
  username: string;
  password: string;
  customerId: number;
  customerName: string;
  packageName: AdminHostingPackageTier;
  diskUsedGb: number;
  bandwidthUsedGb: number;
  startedAt: string;
  dueAt: string;
  isActive: boolean;
}

export type AdminVpsOrderStatus = "pending" | "active" | "cancelled";

export type AdminVpsRuntimeType = "lxd_linux" | "vm_windows_rdp";
export type AdminVpsInstancePowerState = "running" | "stopped";
export type AdminVpsInstanceStatus = "running" | "stopped" | "suspended" | "expired";

export interface AdminVpsInstance {
  id: number;
  containerName: string;
  runtimeType: AdminVpsRuntimeType;
  osImage: string;
  customerId?: number;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  packageName: string;
  vcpuLimit: number;
  ramGbLimit: number;
  diskGbLimit: number;
  ramUsedGb: number;
  diskUsedGb: number;
  internalIp: string;
  publicIp: string;
  natPort: number;
  username: string;
  password: string;
  powerState: AdminVpsInstancePowerState;
  isSuspended: boolean;
  startedAt: string;
  dueAt: string;
}

export type AdminSystemServiceStatus = "running" | "degraded" | "stopped";

export interface AdminSystemService {
  id: string;
  name: string;
  scope: "host" | "hosting-server";
  role: string;
  version: string;
  portLabel: string;
  memoryMb: number;
  uptime: string;
  status: AdminSystemServiceStatus;
}

export interface AdminNatPortRule {
  id: number;
  label: string;
  protocol: "TCP" | "UDP" | "TCP/UDP";
  publicPort: number;
  targetContainer: string;
  targetIp: string;
  targetPort: number;
  cloudflareProxied: boolean;
  isActive: boolean;
}

export interface AdminHostServerInfo {
  hostname: string;
  osName: string;
  lxdVersion: string;
  storageDriver: string;
  publicIp: string;
  uptime: string;
  cpuCores: number;
  cpuThreads: number;
  cpuUsagePercent: number;
  ramTotalGb: number;
  ramUsedGb: number;
  diskTotalGb: number;
  diskUsedGb: number;
  cloudflareZoneStatus: "synced" | "syncing";
  powerDnsStatus: "online" | "degraded";
  maintenanceMode: boolean;
}

export interface AdminServerMonitorData {
  host: AdminHostServerInfo;
  services: AdminSystemService[];
  natRules: AdminNatPortRule[];
}

export type PanelDnsRecordType = "A" | "AAAA" | "CNAME" | "MX" | "TXT";

export interface PanelDnsRecord {
  id: string;
  type: PanelDnsRecordType;
  name: string;
  content: string;
  ttl: number;
  priority?: number;
  proxied: boolean;
}

export interface PanelDnsZone {
  domain: string;
  serverIp: string;
  nameserver1: string;
  nameserver2: string;
  powerDnsStatus: "Aktif" | "Perhatian";
  cloudflareSync: "Tersinkron" | "Menunggu";
  records: PanelDnsRecord[];
}

export interface ClientVpsServiceDetail {
  id: string;
  serviceCode: string;
  containerName: string;
  runtimeType: AdminVpsRuntimeType;
  packageName: string;
  osImage: string;
  status: "Aktif" | "Berhenti" | "Ditangguhkan";
  powerState: AdminVpsInstancePowerState;
  vcpuLimit: number;
  ramGbLimit: number;
  ramUsedGb: number;
  diskGbLimit: number;
  diskUsedGb: number;
  publicIp: string;
  natPort: number;
  internalIp: string;
  username: string;
  password: string;
  hostNode: string;
  orderedAt: string;
  expiresAt: string;
  monthlyPrice: number;
  adminWhatsapp: string;
}

export interface ClientLoginSession {
  id: string;
  device: string;
  ipAddress: string;
  location: string;
  lastActive: string;
  isCurrent?: boolean;
}

export interface ClientProfileData {
  name: string;
  email: string;
  whatsapp: string;
  companyName: string;
  address: string;
  twoFactorEnabled: boolean;
  waDueReminderEnabled: boolean;
  mustChangeInitialPassword: boolean;
  sessions: ClientLoginSession[];
}

export interface ClientInvoiceItem {
  description: string;
  period: string;
  amount: number;
}

export interface ClientInvoiceDetail {
  id: string;
  invoiceNo: string;
  orderNo: string;
  issuedAt: string;
  dueAt: string;
  paidAt?: string;
  status: "Lunas" | "Pending" | "Kedaluwarsa";
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  adminWhatsapp: string;
  items: ClientInvoiceItem[];
  discount: number;
  total: number;
}

export interface AdminBankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface AdminSystemSettings {
  brandName: string;
  adminWhatsapp: string;
  supportEmail: string;
  bankAccounts: AdminBankAccount[];
  nameserver1: string;
  nameserver2: string;
  publicNatIp: string;
  panelUrl: string;
  clientAreaUrl: string;
  powerDnsEndpoint: string;
  powerDnsApiKeyMasked: string;
  cloudflareZoneId: string;
  cloudflareTokenMasked: string;
  reminderDaysBeforeDue: number;
  autoSuspendAfterDays: number;
  autoTerminateAfterDays: number;
  waTemplateHosting: string;
  waTemplateVps: string;
  waTemplateReminder: string;
}

export type AdminIpPoolStatus = "available" | "assigned" | "reserved" | "issue";
export type AdminIpPoolProtocol = "SSH" | "RDP" | "WEB" | "FTP";

export interface AdminIpPortPoolEntry {
  id: number;
  publicIp: string;
  natPort: number;
  protocol: AdminIpPoolProtocol;
  status: AdminIpPoolStatus;
  assignedTarget?: string;
  customerName?: string;
  internalTarget?: string;
  note?: string;
}

export interface PanelCronJob {
  id: string;
  schedule: string;
  scheduleLabel: string;
  command: string;
  isActive: boolean;
  lastRunAt: string;
  lastStatus: "Berhasil" | "Gagal" | "Menunggu";
}

export interface PanelMariaDbDatabase {
  id: string;
  name: string;
  sizeMb: number;
  tableCount: number;
  assignedUsers: string[];
  charset: string;
  createdAt: string;
}

export interface PanelMariaDbUser {
  id: string;
  username: string;
  host: string;
  databases: string[];
  privileges: "ALL PRIVILEGES" | "READ ONLY" | "READ & WRITE";
  createdAt: string;
}

export interface PanelMariaDbData {
  prefix: string;
  dbHost: string;
  dbPort: number;
  engineVersion: string;
  databases: PanelMariaDbDatabase[];
  users: PanelMariaDbUser[];
}

export type AdminHostingOrderStatus =
  "waiting_payment" | "waiting_provision" | "active" | "cancelled";

export interface AdminHostingOrder {
  id: number;
  orderCode: string;
  customerId?: number;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  domain: string;
  packageName: AdminHostingPackageTier;
  periodMonths: number;
  total: number;
  orderedAt: string;
  paymentProofNote?: string;
  isPaid: boolean;
  status: AdminHostingOrderStatus;
  panelUsername?: string;
  panelPassword?: string;
  clientAreaPassword?: string;
  serverIp?: string;
  homeRoot?: string;
  quotaLabel?: string;
  nameserver1?: string;
  nameserver2?: string;
  panelUrl?: string;
  clientAreaUrl?: string;
  activatedAt?: string;
  dueAt?: string;
  cancellationReason?: string;
}

export interface WaHostingAccountInfo {
  domain: string;
  serverIp: string;
  username: string;
  password: string;
  homeRoot: string;
  quotaLabel: string;
  nameserver1: string;
  nameserver2: string;
  contactEmail: string;
  packageName: string;
  panelUrl: string;
  clientAreaUrl: string;
  clientAreaEmail?: string;
  clientAreaPassword?: string;
  customerName?: string;
  customerWhatsapp?: string;
}

export interface AdminVpsOrder {
  id: number;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  packageName: string;
  specs: string;
  total: number;
  orderedAt: string;
  isPaid: boolean;
  status: AdminVpsOrderStatus;
  ipAddress?: string;
  rdpPort?: number;
  windowsUsername?: string;
  windowsPassword?: string;
  serverNode?: string;
  activatedAt?: string;
  dueAt?: string;
  cancellationReason?: string;
}

export interface AdminVoucher {
  id: number;
  code: string;
  discountType: VoucherDiscountType;
  discountValue: number;
  scope: VoucherScope;
  minOrder: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface Order {
  id: number;
  orderNo: string; // "ORD-20261124-3D7880"
  userId: number;
  productId: number;
  domain: string;
  periodMonths: number;
  status: "pending" | "paid" | "provisioning" | "active" | "expired" | "cancelled";
  expiresAt?: string;
  createdAt: string;
}

export interface Service {
  id: number;
  orderId: number;
  userId: number;
  type: Product["type"];
  panelUsername: string; // "cn_369522"
  domain: string;
  docroot: string; // "/users/cn_369522/public_html"
  status: "active" | "suspended" | "expired";
  expiresAt: string;
}

export interface ProvisioningLog {
  id: number;
  serviceId: number;
  step: string;
  status: "ok" | "failed" | "running";
  message: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  actorId: number;
  action: string;
  target: string;
  ip: string;
  createdAt: string;
}

export interface AdminDashboardMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  comparison: string;
  changeDirection: "up" | "down" | "steady";
}

export interface AdminRevenuePoint {
  month: string;
  revenue: number;
}

export interface AdminDashboardOrder {
  orderNo: string;
  customerName: string;
  productName: string;
  amount: number;
  status: Order["status"];
  createdAt: string;
}

export interface AdminServiceHealthItem {
  name: string;
  status: "normal" | "warning" | "critical";
  detail: string;
  usagePercent: number;
}

export interface AdminDashboardActivity {
  id: number;
  title: string;
  detail: string;
  time: string;
  status: "success" | "warning" | "error";
}

export interface AdminDashboardData {
  metrics: AdminDashboardMetric[];
  revenue: AdminRevenuePoint[];
  orders: AdminDashboardOrder[];
  services: AdminServiceHealthItem[];
  activities: AdminDashboardActivity[];
}

export const ADMIN_HOSTING_PACKAGES_DEMO: AdminSharedHostingPackage[] = [
  {
    id: 1,
    code: "PKG-SH-01",
    name: "Starter",
    priceMonthly: 15000,
    annualDiscountPercent: 0,
    diskGb: 2,
    bandwidth: "100 GB",
    domains: 1,
    emailAccounts: 3,
    databases: 2,
    phpVersion: "8.2",
    isActive: true,
    accountCount: 1,
    isPopular: false,
    description: "Paket awal untuk website pribadi dan portofolio.",
  },
  {
    id: 2,
    code: "PKG-SH-02",
    name: "Bisnis",
    priceMonthly: 35000,
    annualDiscountPercent: 15,
    diskGb: 10,
    bandwidth: "Unlimited",
    domains: 5,
    emailAccounts: 20,
    databases: 10,
    phpVersion: "8.2",
    isActive: true,
    accountCount: 1,
    isPopular: true,
    description:
      "Cocok untuk website UKM, blog bertrafik sedang, dan toko online yang memerlukan email profesional terpisah.",
  },
  {
    id: 3,
    code: "PKG-SH-03",
    name: "Pro",
    priceMonthly: 65000,
    annualDiscountPercent: 15,
    diskGb: 30,
    bandwidth: "Unlimited",
    domains: 20,
    emailAccounts: 100,
    databases: 50,
    phpVersion: "8.3",
    isActive: true,
    accountCount: 0,
    isPopular: false,
    description: "Resource besar untuk website dengan trafik tinggi.",
  },
];

export const ADMIN_VPS_DASHBOARD_DEMO: AdminVpsDashboardData = {
  packages: [
    {
      id: 1,
      code: "PKG-VPS-01",
      name: "RDP Standard",
      priceMonthly: 75000,
      vcpu: 2,
      ramGb: 4,
      storageGb: 40,
      bandwidth: "200 Mbps",
      operatingSystem: "Windows Server 2022 Datacenter",
      location: "Jakarta, ID",
      publicIpAllocation: "ipv4-dedicated",
      slotLimit: 5,
      activeVpsCount: 5,
      isActive: true,
      isPopular: true,
      catalogBadge: "Terlaris",
      customerNote:
        "Dilarang keras untuk aktivitas spamming, bot DDoS, brute-force, dan mining kripto. Setup akses akun RDP diproses manual oleh admin dalam 10–30 menit setelah bukti pembayaran divalidasi.",
    },
    {
      id: 2,
      code: "PKG-VPS-02",
      name: "RDP Performance",
      priceMonthly: 150000,
      vcpu: 4,
      ramGb: 8,
      storageGb: 80,
      bandwidth: "1 Gbps",
      operatingSystem: "Windows Server 2022 Datacenter",
      location: "Jakarta, ID",
      publicIpAllocation: "ipv4-dedicated",
      slotLimit: 3,
      activeVpsCount: 3,
      isActive: true,
      isPopular: false,
      catalogBadge: "",
      customerNote: "",
    },
  ],
  pendingActivationCount: 1,
};

export const ADMIN_VOUCHERS_DEMO: AdminVoucher[] = [
  {
    id: 1,
    code: "HEMAT20",
    discountType: "percent",
    discountValue: 20,
    scope: "all",
    minOrder: 0,
    usageLimit: 100,
    usedCount: 34,
    expiresAt: "2026-12-31",
    isActive: true,
  },
  {
    id: 2,
    code: "RDPBARU50",
    discountType: "fixed",
    discountValue: 50000,
    scope: "vps_rdp",
    minOrder: 75000,
    usageLimit: 20,
    usedCount: 20,
    expiresAt: "2027-01-31",
    isActive: true,
  },
  {
    id: 3,
    code: "HOSTING10",
    discountType: "percent",
    discountValue: 10,
    scope: "shared_hosting",
    minOrder: 15000,
    usageLimit: 200,
    usedCount: 48,
    expiresAt: "2027-03-31",
    isActive: true,
  },
  {
    id: 4,
    code: "BLACKFRIDAY",
    discountType: "percent",
    discountValue: 35,
    scope: "all",
    minOrder: 50000,
    usageLimit: 50,
    usedCount: 12,
    expiresAt: "2026-11-20",
    isActive: true,
  },
  {
    id: 5,
    code: "MAHASISWA15",
    discountType: "percent",
    discountValue: 15,
    scope: "shared_hosting",
    minOrder: 0,
    usageLimit: 30,
    usedCount: 3,
    expiresAt: "2027-06-30",
    isActive: false,
  },
];

export const ADMIN_CUSTOMERS_DEMO: AdminCustomer[] = [
  {
    id: 1,
    name: "Siti Rahmawati",
    email: "siti@example.com",
    phone: "0812-3456-7801",
    joinedAt: "2026-11-22",
    status: "active",
    hostingServices: [],
    vpsOrders: [
      {
        orderCode: "ORD-20261122-VPS01",
        packageName: "RDP Standard",
        total: 75000,
        status: "pending",
      },
    ],
  },
  {
    id: 2,
    name: "Budi Santoso",
    email: "budi@example.com",
    phone: "0813-9876-5402",
    joinedAt: "2026-10-05",
    status: "active",
    hostingServices: [
      {
        domain: "budisantoso.id",
        packageName: "Bisnis",
        monthlyPrice: 35000,
        serverName: "DirectAdmin Server ID-01",
        renewsAt: "2027-11-05",
      },
    ],
    vpsOrders: [
      {
        orderCode: "ORD-20261115-VPS00",
        packageName: "RDP Standard",
        total: 75000,
        status: "active",
        osName: "Windows Server 2022",
        ipAddress: "103.147.22.45",
      },
    ],
  },
  {
    id: 3,
    name: "Andi Pratama",
    email: "andi@example.com",
    phone: "0857-1122-3303",
    joinedAt: "2026-09-18",
    status: "active",
    hostingServices: [
      {
        domain: "andipratama.com",
        packageName: "Starter",
        monthlyPrice: 15000,
      },
    ],
    vpsOrders: [],
  },
];

export const ADMIN_HOSTING_ACCOUNTS_DEMO: AdminHostingAccount[] = [
  {
    id: 1,
    domain: "budisantoso.id",
    username: "budisant",
    password: "Bd!7xQ2mLp",
    customerId: 2,
    customerName: "Budi Santoso",
    packageName: "Bisnis",
    diskUsedGb: 3.4,
    bandwidthUsedGb: 21.8,
    startedAt: "2026-10-05",
    dueAt: "2026-11-30",
    isActive: true,
  },
  {
    id: 2,
    domain: "andipratama.com",
    username: "andiprat",
    password: "An#4kR9vTz",
    customerId: 3,
    customerName: "Andi Pratama",
    packageName: "Starter",
    diskUsedGb: 1.7,
    bandwidthUsedGb: 64.2,
    startedAt: "2026-09-18",
    dueAt: "2027-01-18",
    isActive: true,
  },
];

export const ADMIN_HOSTING_ORDERS_DEMO: AdminHostingOrder[] = [
  {
    id: 1,
    orderCode: "ORD-20261124-SH014",
    customerId: 1,
    customerName: "Siti Rahmawati",
    customerEmail: "siti@example.com",
    customerWhatsapp: "0812-3456-7801",
    domain: "tokositi.my.id",
    packageName: "Bisnis",
    periodMonths: 1,
    total: 35000,
    orderedAt: "2026-11-24",
    paymentProofNote: "Transfer BCA Rp 35.000 — bukti dikirim via WA 09:15",
    isPaid: true,
    status: "waiting_provision",
  },
  {
    id: 2,
    orderCode: "ORD-20261124-SH015",
    customerName: "Dimas Mahendra",
    customerEmail: "dimas.mahendra@gmail.com",
    customerWhatsapp: "0858-7741-9902",
    domain: "rumahsenasib.my.id",
    packageName: "Pro",
    periodMonths: 3,
    total: 195000,
    orderedAt: "2026-11-24",
    paymentProofNote: "Menunggu foto bukti transfer dari chat WA",
    isPaid: false,
    status: "waiting_payment",
  },
  {
    id: 3,
    orderCode: "ORD-20261120-SH011",
    customerId: 2,
    customerName: "Budi Santoso",
    customerEmail: "budi@example.com",
    customerWhatsapp: "0813-9876-5402",
    domain: "budisantoso.id",
    packageName: "Bisnis",
    periodMonths: 12,
    total: 357000,
    orderedAt: "2026-11-20",
    paymentProofNote: "Transfer Mandiri Rp 357.000 — terverifikasi WA",
    isPaid: true,
    status: "active",
    panelUsername: "cn_369522",
    panelPassword: "Bd!7xQ2mLp",
    clientAreaPassword: "Cn#8vT4kWz",
    serverIp: "103.147.22.45 (NAT)",
    homeRoot: "/users/cn_369522/public_html",
    quotaLabel: "10 GB NVMe",
    nameserver1: "ns1.cloudnova.id",
    nameserver2: "ns2.cloudnova.id",
    panelUrl: "https://panel.cloudnova.id",
    clientAreaUrl: "https://cloudnova.id/login",
    activatedAt: "2026-11-20",
    dueAt: "2027-11-20",
  },
  {
    id: 4,
    orderCode: "ORD-20261118-SH009",
    customerName: "Rina Oktaviani",
    customerEmail: "rina.oktaviani@mail.com",
    customerWhatsapp: "0821-4432-1190",
    domain: "blogrina.my.id",
    packageName: "Starter",
    periodMonths: 1,
    total: 15000,
    orderedAt: "2026-11-18",
    isPaid: false,
    status: "cancelled",
    cancellationReason: "Tidak mengirim bukti transfer WA lebih dari 24 jam",
  },
];

export const ADMIN_VPS_INSTANCES_DEMO: AdminVpsInstance[] = [
  {
    id: 1,
    containerName: "vps-budi01",
    runtimeType: "lxd_linux",
    osImage: "Ubuntu 22.04 LTS",
    customerId: 2,
    customerName: "Budi Santoso",
    customerEmail: "budi@example.com",
    customerWhatsapp: "0813-9876-5402",
    packageName: "VPS Linux Basic",
    vcpuLimit: 2,
    ramGbLimit: 3,
    diskGbLimit: 20,
    ramUsedGb: 0.9,
    diskUsedGb: 4.2,
    internalIp: "10.120.44.101",
    publicIp: "103.147.22.45",
    natPort: 2201,
    username: "user_budi",
    password: "Cn#8pWq3Zx",
    powerState: "running",
    isSuspended: false,
    startedAt: "2026-11-15",
    dueAt: "2026-12-15",
  },
  {
    id: 2,
    containerName: "vps-siti02",
    runtimeType: "lxd_linux",
    osImage: "Ubuntu 24.04 LTS",
    customerId: 1,
    customerName: "Siti Rahmawati",
    customerEmail: "siti@example.com",
    customerWhatsapp: "0812-3456-7801",
    packageName: "VPS Linux Starter",
    vcpuLimit: 1,
    ramGbLimit: 2,
    diskGbLimit: 15,
    ramUsedGb: 0.4,
    diskUsedGb: 2.1,
    internalIp: "10.120.44.102",
    publicIp: "103.147.22.45",
    natPort: 2202,
    username: "user_siti",
    password: "St!5mR9kLp",
    powerState: "running",
    isSuspended: false,
    startedAt: "2026-11-20",
    dueAt: "2026-11-30",
  },
  {
    id: 3,
    containerName: "vps-andi03",
    runtimeType: "lxd_linux",
    osImage: "AlmaLinux 9",
    customerId: 3,
    customerName: "Andi Pratama",
    customerEmail: "andi@example.com",
    customerWhatsapp: "0857-1122-3303",
    packageName: "VPS Linux Basic",
    vcpuLimit: 1,
    ramGbLimit: 2,
    diskGbLimit: 15,
    ramUsedGb: 0,
    diskUsedGb: 3.6,
    internalIp: "10.120.44.103",
    publicIp: "103.147.22.45",
    natPort: 2203,
    username: "user_andi",
    password: "An#4kR9vTz",
    powerState: "stopped",
    isSuspended: false,
    startedAt: "2026-10-18",
    dueAt: "2026-12-18",
  },
];

export const ADMIN_VPS_ORDERS_DEMO: AdminVpsOrder[] = [
  {
    id: 1,
    orderCode: "ORD-20261122-VPS01",
    customerName: "Siti Rahmawati",
    customerEmail: "siti@example.com",
    packageName: "RDP Standard",
    specs: "2 vCPU · 4 GB RAM · 40 GB NVMe",
    total: 75000,
    orderedAt: "2026-11-22",
    isPaid: true,
    status: "pending",
  },
  {
    id: 2,
    orderCode: "ORD-20261115-VPS00",
    customerName: "Budi Santoso",
    customerEmail: "budi@example.com",
    packageName: "RDP Standard",
    specs: "2 vCPU · 4 GB RAM · 40 GB NVMe",
    total: 75000,
    orderedAt: "2026-11-15",
    isPaid: true,
    status: "active",
    ipAddress: "103.150.21.44",
    rdpPort: 3389,
    windowsUsername: "user_budi",
    windowsPassword: "Rd#8pWq3Zx",
    activatedAt: "2026-11-15",
    dueAt: "2026-12-15",
  },
];

export const ADMIN_DASHBOARD_DEMO: AdminDashboardData = {
  metrics: [
    {
      id: "clients",
      label: "Total Pelanggan",
      value: "1.284",
      change: "+8,2%",
      comparison: "dari bulan lalu",
      changeDirection: "up",
    },
    {
      id: "orders",
      label: "Pesanan Hari Ini",
      value: "28",
      change: "+4",
      comparison: "dibanding kemarin",
      changeDirection: "up",
    },
    {
      id: "revenue",
      label: "Pendapatan Bulan Ini",
      value: "Rp 31,8 jt",
      change: "+12,5%",
      comparison: "dari bulan lalu",
      changeDirection: "up",
    },
    {
      id: "services",
      label: "Layanan Aktif",
      value: "1.036",
      change: "99,98%",
      comparison: "waktu aktif rata-rata",
      changeDirection: "steady",
    },
  ],
  revenue: [
    { month: "Jun", revenue: 18_400_000 },
    { month: "Jul", revenue: 22_100_000 },
    { month: "Agu", revenue: 20_800_000 },
    { month: "Sep", revenue: 27_300_000 },
    { month: "Okt", revenue: 25_600_000 },
    { month: "Nov", revenue: 31_800_000 },
  ],
  orders: [
    {
      orderNo: "ORD-20261125-7F3A10",
      customerName: "Fauzan Nur Hafidz",
      productName: "Hosting Large",
      amount: 55000,
      status: "active",
      createdAt: "2026-11-25T10:42:00",
    },
    {
      orderNo: "ORD-20261125-6D2B91",
      customerName: "Budi Santoso",
      productName: "VPS RDP Medium",
      amount: 150000,
      status: "pending",
      createdAt: "2026-11-25T09:18:00",
    },
    {
      orderNo: "ORD-20261124-4C8E22",
      customerName: "Siti Rahmawati",
      productName: "Hosting Silver",
      amount: 40000,
      status: "provisioning",
      createdAt: "2026-11-24T16:05:00",
    },
    {
      orderNo: "ORD-20261124-2A7D54",
      customerName: "Rizky Pratama",
      productName: "Hosting Bronze",
      amount: 25000,
      status: "paid",
      createdAt: "2026-11-24T13:32:00",
    },
  ],
  services: [
    {
      name: "Web Server 01",
      status: "normal",
      detail: "CPU",
      usagePercent: 42,
    },
    {
      name: "MySQL Cluster",
      status: "warning",
      detail: "Penyimpanan",
      usagePercent: 78,
    },
    {
      name: "Billing API",
      status: "normal",
      detail: "Memori",
      usagePercent: 36,
    },
  ],
  activities: [
    {
      id: 1,
      title: "Pembayaran terkonfirmasi",
      detail: "ORD-20261125-7F3A10 · Fauzan Nur Hafidz",
      time: "5 menit lalu",
      status: "success",
    },
    {
      id: 2,
      title: "Provisioning selesai",
      detail: "hosting-silver.sitirahma.id",
      time: "18 menit lalu",
      status: "success",
    },
    {
      id: 3,
      title: "Pemakaian penyimpanan tinggi",
      detail: "MySQL Cluster · kapasitas 78%",
      time: "32 menit lalu",
      status: "warning",
    },
    {
      id: 4,
      title: "Login admin baru",
      detail: "admin@cloudnova.id · 103.82.14.20",
      time: "1 jam lalu",
      status: "success",
    },
  ],
};

export interface BackupSnapshot {
  id: string;
  label: string;
  scheduleType: "daily" | "weekly";
  scope: string;
  archiveSize: string;
  status: "ready" | "in_progress";
}

export type FileEntryKind = "folder" | "php" | "config" | "archive" | "text";

export interface FileEntry {
  id: string;
  name: string;
  path: string;
  parentPath: string;
  kind: FileEntryKind;
  isDir: boolean;
  size: string;
  modifiedAt: string;
  permissions: string;
  badge?: string;
  content?: string;
}

export interface PanelDomain {
  id: string;
  domain: string;
  documentRoot: string;
  redirectTo: string | null;
  forceHttps: boolean;
  sslActive: boolean;
  sslExpiry: string;
  isPrimary?: boolean;
  isSystemSubdomain?: boolean;
}

export interface PanelSubdomain {
  id: string;
  prefix: string;
  parentDomain: string;
  fqdn: string;
  documentRoot: string;
  redirectTo: string | null;
  recordType: string;
  autoSslActive: boolean;
}

export interface PanelFtpAccount {
  id: string;
  username: string;
  subtitle: string;
  directory: string;
  usedMb: number;
  quotaMb: number | null; // null = tak terbatas
  isSystemAccount?: boolean;
}

export interface PanelEmailAccount {
  id: string;
  email: string;
  roleLabel: string;
  status: "active" | "suspended";
  usedMb: number;
  quotaGb: number;
}

export type MetricsRangeKey = "7d" | "30d" | "90d";

export interface MetricsPoint {
  dateLabel: string;
  fullDate: string;
  bandwidthGb: number;
  visitors: number;
  isPeak?: boolean;
}

export interface MetricsDomainSnapshot {
  domain: string;
  uniqueVisitors: string;
  visitorsDelta: string;
  visitorsPrevNote: string;
  bandwidthGb: number;
  bandwidthQuotaGb: number;
  httpRequests: string;
  httpSuccessRate: string;
  httpAnomalyNote: string;
  avgResponseMs: number;
  responseDeltaMs: string;
  latencyBreakdown: string;
  points: MetricsPoint[];
}

// ─── Security ────────────────────────────────────────────────────────────────

export interface SecuritySslDomain {
  host: string;
  secured: boolean;
}

export interface SecuritySshKey {
  id: string;
  name: string;
  fingerprint: string;
  addedAt: string;
}

export type SecurityFirewallFeature = "modsec" | "hotlink" | "privacy";

export interface SecurityFirewallRule {
  id: SecurityFirewallFeature;
  label: string;
  badge: string;
  badgeVariant: "emerald" | "slate";
  description: string;
  defaultEnabled: boolean;
}

export interface SecurityPageData {
  certAuthority: string;
  renewalDate: string;
  renewalDaysLeft: number;
  cipherSuite: string;
  sslDomains: SecuritySslDomain[];
  sshPort: number;
  sshKeyCount: number;
  firewallRules: SecurityFirewallRule[];
  acmeDaemonVersion: string;
}

// ─── Server Info ─────────────────────────────────────────────────────────────

export type ServerInfoTab = "hosting" | "server" | "resources" | "php";

export interface ServerResourceMetric {
  id: string;
  label: string;
  icon: string;
  badge: string;
  value: string;
  detail: string;
  percent: number;
  barColor: string;
  statusLabel: string;
  statusVariant: "emerald" | "slate";
  footnote: string;
}

export interface ServerHostDetail {
  label: string;
  value: string;
  copyable?: boolean;
  extraBadge?: string;
  statusDot?: boolean;
}

export interface ServerPhpDirective {
  name: string;
  value: string;
  isActive?: boolean;
}

export interface ServerPhpVersion {
  label: string;
  value: string;
}

export interface ServerInfoPageData {
  clusterLabel: string;
  nodeLabel: string;
  loadAvg: string;
  resources: ServerResourceMetric[];
  hostDetails: ServerHostDetail[];
  phpVersions: ServerPhpVersion[];
  phpDirectives: ServerPhpDirective[];
  phpEngine: string;
  dataCenter: string;
  loadedModules: number;
}

// ─── Account Settings ────────────────────────────────────────────────────────

export type AccountPasswordStrengthLevel = "empty" | "weak" | "medium" | "strong";

export interface AccountPasswordStrength {
  level: AccountPasswordStrengthLevel;
  label: string;
  score: 0 | 1 | 2 | 3 | 4;
}

export interface AccountSelectOption {
  value: string;
  label: string;
}

export interface AccountProfile {
  username: string;
  accountCode: string;
  planName: string;
  roleLabel: string;
  memberSince: string;
  primaryEmail: string;
  primaryEmailVerified: boolean;
  recoveryEmail: string;
  language: string;
  timezone: string;
  lastSyncedLabel: string;
}

export interface AccountTwoFactorInfo {
  enabled: boolean;
  methodLabel: string;
  verifiedAt: string;
  secretKey: string;
  recoveryCodes: string[];
}

export interface AccountSessionInfo {
  id: string;
  deviceLabel: string;
  browserOs: string;
  ipAddress: string;
  isCurrent: boolean;
  status: "aktif" | "nonaktif";
}

export interface AccountSettingsData {
  profile: AccountProfile;
  twoFactor: AccountTwoFactorInfo;
  sessions: AccountSessionInfo[];
}

// ─── Client Area: Shared Hosting ─────────────────────────────────────────────

export type ClientHostingStatus = "Aktif" | "Pending" | "Ditangguhkan" | "Expired";

export interface ClientHostingService {
  id: string;
  packageName: string;
  domain: string;
  panelUsername: string;
  orderNo: string;
  orderedAt: string;
  expiresAt: string;
  status: ClientHostingStatus;
  diskUsedLabel: string;
  diskLimitLabel: string;
  bandwidthLabel: string;
  serverNode: string;
  ipAddress: string;
  docroot: string;
}

export type ClientHostingResourceKind = "disk" | "bandwidth" | "domains" | "inodes";
export type ClientHostingPerformanceLevel = 1 | 2 | 3 | 4 | 5;

export interface ClientHostingResourceUsage {
  kind: ClientHostingResourceKind;
  label: string;
  used: number;
  limit: number | null;
  unit: "GB" | "domain" | "file";
  usagePercent: number;
}

export interface ClientHostingUpgradeOption {
  id: string;
  name: string;
  monthlyPrice: number;
  diskGb: number;
  vcpu: number;
  summary: string;
}

export interface ClientHostingServiceDetail extends ClientHostingService {
  serviceCode: string;
  plan: {
    diskGb: number;
    vcpu: number;
    domainLimit: number | null;
    storageType: "NVMe";
  };
  billing: {
    registeredAt: string;
    dueAt: string;
    renewalPrice: number;
    paymentMethod: string;
  };
  access: {
    panelHostname: string;
    panelPort: number;
    serverLocation: string;
    nameservers: string[];
    sslStatus: "valid" | "expiring" | "invalid";
  };
  backup: {
    isActive: boolean;
    lastBackupLabel: string;
    retentionDays: number;
    provider: string;
  };
  resources: ClientHostingResourceUsage[];
  performance: {
    status: "optimal" | "warning";
    loadAverage: number;
    history: ClientHostingPerformanceLevel[];
  };
  upgradeOptions: ClientHostingUpgradeOption[];
}

export const CLIENT_HOSTING_NAMESERVERS_DEMO: string[] = [
  "noor.ns.cloudflare.com",
  "stanley.ns.cloudflare.com",
];

export const CLIENT_HOSTING_SERVICES_DEMO: ClientHostingServiceDetail[] = [
  {
    id: "hs-169522",
    serviceCode: "HS_169522",
    packageName: "Large",
    domain: "mygram.my.id",
    panelUsername: "cn_369522",
    orderNo: "ORD-20261124-3D7B80",
    orderedAt: "24 Nov 2026",
    expiresAt: "24 Des 2026",
    status: "Aktif",
    diskUsedLabel: "1.42 GB",
    diskLimitLabel: "25 GB NVMe",
    bandwidthLabel: "Unmetered",
    serverNode: "srv01.cloudnova.id",
    ipAddress: "103.145.22.88",
    docroot: "/users/cn_369522/public_html",
    plan: {
      diskGb: 25,
      vcpu: 2,
      domainLimit: null,
      storageType: "NVMe",
    },
    billing: {
      registeredAt: "2026-11-24",
      dueAt: "2026-12-24",
      renewalPrice: 55000,
      paymentMethod: "Mandiri Virtual Account (H2H)",
    },
    access: {
      panelHostname: "srv01.cloudnova.id",
      panelPort: 2083,
      serverLocation: "Singapore SG1 Equinix",
      nameservers: CLIENT_HOSTING_NAMESERVERS_DEMO,
      sslStatus: "valid",
    },
    backup: {
      isActive: true,
      lastBackupLabel: "4 jam yang lalu",
      retentionDays: 30,
      provider: "JetBackup 5 Enterprise",
    },
    resources: [
      {
        kind: "disk",
        label: "Disk Space (NVMe)",
        used: 1.42,
        limit: 25,
        unit: "GB",
        usagePercent: 5.6,
      },
      {
        kind: "bandwidth",
        label: "Bandwidth Bulanan",
        used: 18.42,
        limit: null,
        unit: "GB",
        usagePercent: 14,
      },
      {
        kind: "domains",
        label: "Addon Domains",
        used: 1,
        limit: null,
        unit: "domain",
        usagePercent: 8,
      },
      {
        kind: "inodes",
        label: "Inode Usage (File Count)",
        used: 14290,
        limit: 250000,
        unit: "file",
        usagePercent: 5.7,
      },
    ],
    performance: {
      status: "optimal",
      loadAverage: 0.12,
      history: [2, 3, 2, 4, 3, 5, 4, 5, 4, 5, 3, 4],
    },
    upgradeOptions: [
      {
        id: "pro",
        name: "Pro",
        monthlyPrice: 65000,
        diskGb: 30,
        vcpu: 4,
        summary: "30 GB NVMe, 4 vCPU, hingga 20 domain",
      },
    ],
  },
];

export type AuthViewMode = "login" | "register" | "forgot";

export type AuthLanguage = "id" | "en";

export type AuthFeatureIcon = "shield" | "grid" | "zap";

export interface AuthFeatureItem {
  id: string;
  icon: AuthFeatureIcon;
  title: string;
  description: string;
}

export interface LoginFormValues {
  identifier: string;
  password: string;
  twoFactorCode: string;
  useTwoFactor: boolean;
  rememberMe: boolean;
}

export interface RegisterFormValues {
  fullName: string;
  email: string;
  whatsapp: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export const AUTH_SIDE_FEATURES: AuthFeatureItem[] = [
  {
    id: "security",
    icon: "shield",
    title: "Akun terlindungi",
    description: "Verifikasi 2 langkah dan catatan aktivitas login.",
  },
  {
    id: "unified",
    icon: "grid",
    title: "Semua di satu tempat",
    description: "Hosting, VPS, voucher, dan tagihan dalam satu dashboard.",
  },
  {
    id: "uptime",
    icon: "zap",
    title: "Server stabil",
    description: "Status layanan dipantau langsung secara real-time.",
  },
];

// ─── Client Area: Dashboard ──────────────────────────────────────────────────

export type ClientDashboardMetricIcon = "server" | "domain" | "billing" | "order";

export interface ClientDashboardMetric {
  id: string;
  label: string;
  value: string;
  badgeStatus: string;
  badgeLabel: string;
  detail: string;
  icon: ClientDashboardMetricIcon;
  footerLeft: string;
  footerRight: { label: string; href?: string };
}

export type ClientDashboardServerMetricTone = "blue" | "emerald" | "slate";

export interface ClientDashboardServerMetric {
  id: "cpu" | "ram" | "io";
  label: string;
  value: string;
  percent: number;
  tone: ClientDashboardServerMetricTone;
  footnote: string;
}

export interface ClientDashboardInvoice {
  orderNo: string;
  badgeStatus: string;
  badgeLabel: string;
  total: number;
  paymentMethod: string;
  paidAt: string;
  planName: string;
  referenceNo: string;
  protectionLabel: string;
  protectionDetail: string;
}

export type ClientDashboardNoticeTone = "info" | "neutral";

export interface ClientDashboardNotice {
  id: string;
  title: string;
  detail: string;
  time: string;
  tone: ClientDashboardNoticeTone;
}

export interface ClientDashboardData {
  profile: { name: string; tierLabel: string };
  node: { label: string; sla: string };
  metrics: ClientDashboardMetric[];
  service: ClientHostingServiceDetail;
  serverMetrics: ClientDashboardServerMetric[];
  invoice: ClientDashboardInvoice;
  notices: ClientDashboardNotice[];
}

export const CLIENT_DASHBOARD_DEMO: ClientDashboardData = {
  profile: { name: "Fauzan Nur Hafidz", tierLabel: "Tier Pro" },
  node: { label: "Status Node SG1", sla: "99,98% SLA" },
  metrics: [
    {
      id: "services",
      label: "Layanan Aktif",
      value: "1",
      badgeStatus: "aktif",
      badgeLabel: "Operasional",
      detail: "Shared Hosting Large",
      icon: "server",
      footerLeft: "Server: id-cgk1",
      footerRight: { label: "Kelola", href: "/client/hosting" },
    },
    {
      id: "domains",
      label: "Domain Aktif",
      value: "1",
      badgeStatus: "live",
      badgeLabel: "DNS Valid",
      detail: "mygram.my.id",
      icon: "domain",
      footerLeft: "Exp: 24 Des 2026",
      footerRight: { label: "DNS", href: "/panel/domains" },
    },
    {
      id: "billing",
      label: "Tagihan Belum Dibayar",
      value: "0",
      badgeStatus: "lunas",
      badgeLabel: "Tertib",
      detail: "Semua Lunas Terverifikasi",
      icon: "billing",
      footerLeft: "Next: 24 Des 2026",
      footerRight: { label: "Rp 0,-" },
    },
    {
      id: "orders",
      label: "Pesanan Selesai",
      value: "1",
      badgeStatus: "baru",
      badgeLabel: "H2H Auto",
      detail: "ORD-20261124-3D7B80",
      icon: "order",
      footerLeft: "Via Mandiri VA",
      footerRight: { label: "Faktur", href: "/client/invoices" },
    },
  ],
  service: CLIENT_HOSTING_SERVICES_DEMO[0],
  serverMetrics: [
    {
      id: "cpu",
      label: "CPU Usage",
      value: "12,4%",
      percent: 12.4,
      tone: "blue",
      footnote: "1 Core terpakai dari 2 Core vCPU",
    },
    {
      id: "ram",
      label: "RAM Terpakai",
      value: "512 MB / 2 GB",
      percent: 25.6,
      tone: "blue",
      footnote: "25,6% • Status optimal",
    },
    {
      id: "io",
      label: "I/O Speed",
      value: "2,1 MB/s",
      percent: 18,
      tone: "emerald",
      footnote: "Limit: 20 MB/s burst capable",
    },
  ],
  invoice: {
    orderNo: "ORD-20261124-3D7B80",
    badgeStatus: "lunas",
    badgeLabel: "Lunas",
    total: 55000,
    paymentMethod: "Mandiri VA H2H",
    paidAt: "24 Nov 2026 • 14:32 WIB",
    planName: "Shared Hosting Large (1 Bln)",
    referenceNo: "DUITKU-VA-98421098",
    protectionLabel: "SSL & DDoS Shield Aktif",
    protectionDetail: "Perlindungan Layer 3/4 & Layer 7 aktif",
  },
  notices: [
    {
      id: "bandwidth-sg1",
      title: "Peningkatan Kapasitas Bandwidth SG1",
      detail:
        "Jaringan tulang punggung Equinix Singapore telah ditingkatkan menjadi 40 Gbps tanpa downtime.",
      time: "Kemarin • 09:00 WIB",
      tone: "info",
    },
    {
      id: "backup-harian",
      title: "Snapshot Backup Otomatis Selesai",
      detail:
        "Cadangan harian untuk direktori public_html dan basis data tersimpan di off-site cluster.",
      time: "25 Nov 2026 • 03:15 WIB",
      tone: "neutral",
    },
  ],
};

// ─── Panel: Dashboard ────────────────────────────────────────────────────────

export type PanelToolGroup = "utama" | "tambahan";

export type PanelToolIconKey =
  "files" | "domains" | "databases" | "subdomains" | "ftp" | "email" | "metrics" | "security";

export interface PanelToolItem {
  id: string;
  label: string;
  subtitle?: string;
  href: string;
  group: PanelToolGroup;
  icon: PanelToolIconKey;
  keywords: string;
}

export type PanelInfoIconKey = "hosting" | "server" | "resources" | "php";

export interface PanelInfoLink {
  id: string;
  label: string;
  href: string;
  icon: PanelInfoIconKey;
}

export interface PanelSystemOverviewItem {
  id: string;
  label: string;
  value: string;
  href: string;
  icon: PanelInfoIconKey;
}

export interface PanelDashboardData {
  tools: PanelToolItem[];
  infoLinks: PanelInfoLink[];
  overview: PanelSystemOverviewItem[];
}

export const PANEL_DASHBOARD_DEMO: PanelDashboardData = {
  tools: [
    {
      id: "files",
      label: "File Manager",
      href: "/panel/files",
      group: "utama",
      icon: "files",
      keywords: "file manager folder upload edit chmod public_html direktori",
    },
    {
      id: "domains",
      label: "Domain & SSL",
      href: "/panel/domains",
      group: "utama",
      icon: "domains",
      keywords: "domain dns zone records https ssl sertifikat",
    },
    {
      id: "databases",
      label: "Database MySQL",
      href: "/panel/databases",
      group: "utama",
      icon: "databases",
      keywords: "mysql mariadb database tabel user privileges basis data",
    },
    {
      id: "subdomains",
      label: "Subdomain",
      href: "/panel/subdomains",
      group: "utama",
      icon: "subdomains",
      keywords: "subdomain prefix redirect document root",
    },
    {
      id: "ftp",
      label: "Akses FTP",
      subtitle: "Kelola akun",
      href: "/panel/ftp",
      group: "utama",
      icon: "ftp",
      keywords: "ftp sftp transfer akun quota host port",
    },
    {
      id: "email",
      label: "Akun Email",
      href: "/panel/email",
      group: "tambahan",
      icon: "email",
      keywords: "email webmail forwarder mailbox smtp imap surat",
    },
    {
      id: "metrics",
      label: "Metrik & Trafik",
      href: "/panel/metrics",
      group: "tambahan",
      icon: "metrics",
      keywords: "metrik bandwidth traffic pengunjung statistik log",
    },
    {
      id: "security",
      label: "Security & SSL",
      href: "/panel/security",
      group: "tambahan",
      icon: "security",
      keywords: "security ssl tls firewall ssh keys keamanan blokir ip",
    },
  ],
  infoLinks: [
    { id: "hosting", label: "Akun Hosting", href: "/panel/account", icon: "hosting" },
    { id: "server", label: "Detail Server", href: "/panel/server-info", icon: "server" },
    {
      id: "resources",
      label: "Penggunaan Resource",
      href: "/panel/server-info",
      icon: "resources",
    },
    { id: "php", label: "Konfigurasi PHP", href: "/panel/php", icon: "php" },
  ],
  overview: [
    {
      id: "server",
      label: "Detail Server",
      value: "OpenLiteSpeed 1.8",
      href: "/panel/server-info",
      icon: "server",
    },
    {
      id: "resources",
      label: "Penggunaan Resource",
      value: "34% · 17,2 GB",
      href: "/panel/server-info",
      icon: "resources",
    },
    {
      id: "php",
      label: "Konfigurasi PHP",
      value: "PHP 8.2",
      href: "/panel/php",
      icon: "php",
    },
  ],
};

export const ADMIN_SERVER_MONITOR_DEMO: AdminServerMonitorData = {
  host: {
    hostname: "ubuntu-server-01",
    osName: "Ubuntu 24.04 LTS (Bare-Metal)",
    lxdVersion: "LXD 5.21 LTS",
    storageDriver: "Btrfs (Thin Copy-on-Write)",
    publicIp: "103.147.22.45",
    uptime: "28 hari 14 jam",
    cpuCores: 6,
    cpuThreads: 6,
    cpuUsagePercent: 31,
    ramTotalGb: 12,
    ramUsedGb: 4.8,
    diskTotalGb: 120,
    diskUsedGb: 34.6,
    cloudflareZoneStatus: "synced",
    powerDnsStatus: "online",
    maintenanceMode: false,
  },
  services: [
    {
      id: "openlitespeed",
      name: "OpenLiteSpeed",
      scope: "hosting-server",
      role: "Web Server & Reverse Proxy Shared Hosting",
      version: "1.8.2",
      portLabel: "80 / 443 / 7080",
      memoryMb: 420,
      uptime: "28h 14j",
      status: "running",
    },
    {
      id: "mariadb",
      name: "MariaDB Server",
      scope: "hosting-server",
      role: "Database MySQL Multi-Tenant Shared Hosting",
      version: "10.11 LTS",
      portLabel: "3306 (Internal)",
      memoryMb: 680,
      uptime: "28h 14j",
      status: "running",
    },
    {
      id: "pure-ftpd",
      name: "Pure-FTPd",
      scope: "hosting-server",
      role: "Layanan Transfer File FTP / FTPS User Hosting",
      version: "1.0.51",
      portLabel: "21 + 30000-30050",
      memoryMb: 48,
      uptime: "28h 14j",
      status: "running",
    },
    {
      id: "powerdns",
      name: "PowerDNS Authoritative",
      scope: "hosting-server",
      role: "DNS Authoritative (ns1 & ns2 CloudNova)",
      version: "4.9",
      portLabel: "53 (TCP/UDP)",
      memoryMb: 112,
      uptime: "28h 14j",
      status: "running",
    },
    {
      id: "lxd",
      name: "LXD Daemon",
      scope: "host",
      role: "Orchestrator Container hosting-server & vps-*",
      version: "5.21 LTS",
      portLabel: "Unix Socket / 8443",
      memoryMb: 260,
      uptime: "28h 14j",
      status: "running",
    },
    {
      id: "cloudflare-nat",
      name: "Cloudflare NAT Sync",
      scope: "host",
      role: "Sinkronisasi IP Publik NAT & DNS Edge",
      version: "Worker v1",
      portLabel: "HTTPS API",
      memoryMb: 34,
      uptime: "12h 06j",
      status: "running",
    },
  ],
  natRules: [
    {
      id: 1,
      label: "HTTP Shared Hosting (OpenLiteSpeed)",
      protocol: "TCP",
      publicPort: 80,
      targetContainer: "hosting-server",
      targetIp: "10.120.44.10",
      targetPort: 80,
      cloudflareProxied: true,
      isActive: true,
    },
    {
      id: 2,
      label: "HTTPS Shared Hosting (OpenLiteSpeed)",
      protocol: "TCP",
      publicPort: 443,
      targetContainer: "hosting-server",
      targetIp: "10.120.44.10",
      targetPort: 443,
      cloudflareProxied: true,
      isActive: true,
    },
    {
      id: 3,
      label: "FTP Control (Pure-FTPd)",
      protocol: "TCP",
      publicPort: 21,
      targetContainer: "hosting-server",
      targetIp: "10.120.44.10",
      targetPort: 21,
      cloudflareProxied: false,
      isActive: true,
    },
    {
      id: 4,
      label: "SSH NAT — VPS Budi Santoso",
      protocol: "TCP",
      publicPort: 2201,
      targetContainer: "vps-budi01",
      targetIp: "10.120.44.101",
      targetPort: 22,
      cloudflareProxied: false,
      isActive: true,
    },
    {
      id: 5,
      label: "SSH NAT — VPS Siti Rahmawati",
      protocol: "TCP",
      publicPort: 2202,
      targetContainer: "vps-siti02",
      targetIp: "10.120.44.102",
      targetPort: 22,
      cloudflareProxied: false,
      isActive: true,
    },
    {
      id: 6,
      label: "SSH NAT — VPS Andi Pratama",
      protocol: "TCP",
      publicPort: 2203,
      targetContainer: "vps-andi03",
      targetIp: "10.120.44.103",
      targetPort: 22,
      cloudflareProxied: false,
      isActive: false,
    },
  ],
};

export const PANEL_DNS_ZONES_DEMO: PanelDnsZone[] = [
  {
    domain: "mygram.my.id",
    serverIp: "103.147.22.45",
    nameserver1: "ns1.cloudnova.id",
    nameserver2: "ns2.cloudnova.id",
    powerDnsStatus: "Aktif",
    cloudflareSync: "Tersinkron",
    records: [
      {
        id: "dns-1",
        type: "A",
        name: "@",
        content: "103.147.22.45",
        ttl: 300,
        proxied: true,
      },
      {
        id: "dns-2",
        type: "CNAME",
        name: "www",
        content: "mygram.my.id",
        ttl: 300,
        proxied: true,
      },
      {
        id: "dns-3",
        type: "A",
        name: "api",
        content: "103.147.22.45",
        ttl: 300,
        proxied: true,
      },
      {
        id: "dns-4",
        type: "A",
        name: "ftp",
        content: "103.147.22.45",
        ttl: 3600,
        proxied: false,
      },
      {
        id: "dns-5",
        type: "MX",
        name: "@",
        content: "mail.mygram.my.id",
        ttl: 3600,
        priority: 10,
        proxied: false,
      },
      {
        id: "dns-6",
        type: "TXT",
        name: "@",
        content: "v=spf1 a mx ip4:103.147.22.45 ~all",
        ttl: 3600,
        proxied: false,
      },
    ],
  },
  {
    domain: "tokositi.my.id",
    serverIp: "103.147.22.45",
    nameserver1: "ns1.cloudnova.id",
    nameserver2: "ns2.cloudnova.id",
    powerDnsStatus: "Aktif",
    cloudflareSync: "Tersinkron",
    records: [
      {
        id: "dns-7",
        type: "A",
        name: "@",
        content: "103.147.22.45",
        ttl: 300,
        proxied: true,
      },
      {
        id: "dns-8",
        type: "CNAME",
        name: "www",
        content: "tokositi.my.id",
        ttl: 300,
        proxied: true,
      },
    ],
  },
];

export const CLIENT_VPS_SERVICES_DEMO: ClientVpsServiceDetail[] = [
  {
    id: "vps-budi01",
    serviceCode: "VPS_2201",
    containerName: "vps-budi01",
    runtimeType: "lxd_linux",
    packageName: "VPS Linux Basic",
    osImage: "Ubuntu 22.04 LTS",
    status: "Aktif",
    powerState: "running",
    vcpuLimit: 2,
    ramGbLimit: 3,
    ramUsedGb: 0.9,
    diskGbLimit: 20,
    diskUsedGb: 4.2,
    publicIp: "103.147.22.45",
    natPort: 2201,
    internalIp: "10.120.44.101",
    username: "user_budi",
    password: "Cn#8pWq3Zx",
    hostNode: "ubuntu-server-01 (LXD Jakarta)",
    orderedAt: "15 Nov 2026",
    expiresAt: "15 Des 2026",
    monthlyPrice: 75000,
    adminWhatsapp: "6281234567890",
  },
  {
    id: "vps-siti02",
    serviceCode: "VPS_2202",
    containerName: "vps-siti02",
    runtimeType: "lxd_linux",
    packageName: "VPS Linux Starter",
    osImage: "Ubuntu 24.04 LTS",
    status: "Aktif",
    powerState: "running",
    vcpuLimit: 1,
    ramGbLimit: 2,
    ramUsedGb: 0.4,
    diskGbLimit: 15,
    diskUsedGb: 2.1,
    publicIp: "103.147.22.45",
    natPort: 2202,
    internalIp: "10.120.44.102",
    username: "user_siti",
    password: "St!5mR9kLp",
    hostNode: "ubuntu-server-01 (LXD Jakarta)",
    orderedAt: "20 Nov 2026",
    expiresAt: "30 Nov 2026",
    monthlyPrice: 50000,
    adminWhatsapp: "6281234567890",
  },
];

export const CLIENT_PROFILE_DEMO: ClientProfileData = {
  name: "Budi Santoso",
  email: "budi@example.com",
  whatsapp: "0813-9876-5402",
  companyName: "Toko Digital Santoso",
  address: "Jl. Raya Karawang Barat No. 18, Jawa Barat",
  twoFactorEnabled: false,
  waDueReminderEnabled: true,
  mustChangeInitialPassword: true,
  sessions: [
    {
      id: "sess-1",
      device: "Chrome 131 · Windows 11",
      ipAddress: "103.82.14.20",
      location: "Karawang, ID",
      lastActive: "Aktif sekarang",
      isCurrent: true,
    },
    {
      id: "sess-2",
      device: "Chrome Mobile · Android",
      ipAddress: "114.122.41.88",
      location: "Jakarta, ID",
      lastActive: "2 jam lalu",
    },
  ],
};

export const CLIENT_INVOICES_DEMO: ClientInvoiceDetail[] = [
  {
    id: "INV-202611-0002",
    invoiceNo: "INV-202611-0002",
    orderNo: "ORD-20261124-VPS02",
    issuedAt: "24 Nov 2026",
    dueAt: "30 Nov 2026",
    status: "Pending",
    paymentMethod: "Transfer Manual + Konfirmasi WA",
    customerName: "Budi Santoso",
    customerEmail: "budi@example.com",
    customerWhatsapp: "0813-9876-5402",
    adminWhatsapp: "6281234567890",
    items: [
      {
        description: "Perpanjangan VPS Linux Basic (vps-budi01 · 2 vCPU · 3 GB RAM)",
        period: "15 Des 2026 – 15 Jan 2027",
        amount: 75000,
      },
    ],
    discount: 0,
    total: 75000,
  },
  {
    id: "INV-202611-0001",
    invoiceNo: "INV-202611-0001",
    orderNo: "ORD-20261120-SH011",
    issuedAt: "20 Nov 2026",
    dueAt: "24 Nov 2026",
    paidAt: "20 Nov 2026",
    status: "Lunas",
    paymentMethod: "Transfer BCA (Terverifikasi WA)",
    customerName: "Budi Santoso",
    customerEmail: "budi@example.com",
    customerWhatsapp: "0813-9876-5402",
    adminWhatsapp: "6281234567890",
    items: [
      {
        description: "Shared Hosting Bisnis — budisantoso.id (10 GB NVMe)",
        period: "20 Nov 2026 – 20 Nov 2027 (12 Bulan)",
        amount: 420000,
      },
    ],
    discount: 63000,
    total: 357000,
  },
];

export const ADMIN_SYSTEM_SETTINGS_DEMO: AdminSystemSettings = {
  brandName: "CloudNova",
  adminWhatsapp: "6281234567890",
  supportEmail: "support@cloudnova.id",
  bankAccounts: [
    {
      id: "bca",
      bankName: "Bank BCA",
      accountNumber: "7310-4829-11",
      accountHolder: "CloudNova Indonesia",
    },
    {
      id: "mandiri",
      bankName: "Bank Mandiri",
      accountNumber: "132-00-2481902-4",
      accountHolder: "CloudNova Indonesia",
    },
  ],
  nameserver1: "ns1.cloudnova.id",
  nameserver2: "ns2.cloudnova.id",
  publicNatIp: "103.147.22.45",
  panelUrl: "https://panel.cloudnova.id",
  clientAreaUrl: "https://cloudnova.id/login",
  powerDnsEndpoint: "http://10.120.44.10:8081/api/v1",
  powerDnsApiKeyMasked: "pdns_live_••••••••••••9a4f",
  cloudflareZoneId: "cf_zone_8a91c4e02b11",
  cloudflareTokenMasked: "cf_tok_••••••••••••7d2c",
  reminderDaysBeforeDue: 3,
  autoSuspendAfterDays: 3,
  autoTerminateAfterDays: 14,
  waTemplateHosting: `+===================================+
| New Account Info — CloudNova      |
+===================================+
| Domain: {{domain}}
| IP: {{serverIp}}
| UserName: {{username}}
| PassWord: {{password}}
| HomeRoot: {{homeRoot}}
| Quota: {{quota}}
| NameServer1: {{ns1}}
| NameServer2: {{ns2}}
| Panel Login: {{panelUrl}}
| Client Area: {{clientAreaUrl}}
+===================================+`,
  waTemplateVps: `+===================================+
| New VPS Info — CloudNova          |
+===================================+
| Container: {{containerName}}
| OS: {{osImage}}
| SSH: ssh {{username}}@{{publicIp}} -p {{natPort}}
| Password: {{password}}
| Aktif s/d: {{dueAt}}
+===================================+`,
  waTemplateReminder: `Halo {{customerName}}, layanan {{serviceName}} akan jatuh tempo pada {{dueAt}} (tagihan {{total}}). Silakan transfer dan kirim bukti bayar ke chat WA ini agar layanan tetap aktif.`,
};

export const ADMIN_IP_POOL_DEMO: AdminIpPortPoolEntry[] = [
  {
    id: 1,
    publicIp: "103.147.22.45",
    natPort: 80,
    protocol: "WEB",
    status: "assigned",
    assignedTarget: "hosting-server",
    customerName: "Shared Hosting (OpenLiteSpeed)",
    internalTarget: "10.120.44.10:80",
  },
  {
    id: 2,
    publicIp: "103.147.22.45",
    natPort: 443,
    protocol: "WEB",
    status: "assigned",
    assignedTarget: "hosting-server",
    customerName: "Shared Hosting (HTTPS/Cloudflare)",
    internalTarget: "10.120.44.10:443",
  },
  {
    id: 3,
    publicIp: "103.147.22.45",
    natPort: 21,
    protocol: "FTP",
    status: "assigned",
    assignedTarget: "hosting-server",
    customerName: "Pure-FTPd Shared Hosting",
    internalTarget: "10.120.44.10:21",
  },
  {
    id: 4,
    publicIp: "103.147.22.45",
    natPort: 2201,
    protocol: "SSH",
    status: "assigned",
    assignedTarget: "vps-budi01",
    customerName: "Budi Santoso",
    internalTarget: "10.120.44.101:22",
  },
  {
    id: 5,
    publicIp: "103.147.22.45",
    natPort: 2202,
    protocol: "SSH",
    status: "assigned",
    assignedTarget: "vps-siti02",
    customerName: "Siti Rahmawati",
    internalTarget: "10.120.44.102:22",
  },
  {
    id: 6,
    publicIp: "103.147.22.45",
    natPort: 2203,
    protocol: "SSH",
    status: "reserved",
    assignedTarget: "vps-andi03",
    customerName: "Andi Pratama (Stopped)",
    internalTarget: "10.120.44.103:22",
  },
  {
    id: 7,
    publicIp: "103.147.22.45",
    natPort: 2204,
    protocol: "SSH",
    status: "available",
    note: "Siap dialokasikan ke container LXD baru",
  },
  {
    id: 8,
    publicIp: "103.147.22.45",
    natPort: 2205,
    protocol: "SSH",
    status: "available",
    note: "Siap dialokasikan ke container LXD baru",
  },
  {
    id: 9,
    publicIp: "103.147.22.45",
    natPort: 33891,
    protocol: "RDP",
    status: "available",
    note: "Cadangan port NAT VM Windows RDP",
  },
];

export const PANEL_CRON_JOBS_DEMO: PanelCronJob[] = [
  {
    id: "cron-1",
    schedule: "* * * * *",
    scheduleLabel: "Setiap menit",
    command: "/usr/bin/php /users/cn_369522/public_html/artisan schedule:run >> /dev/null 2>&1",
    isActive: true,
    lastRunAt: "24 Nov 2026 14:32",
    lastStatus: "Berhasil",
  },
  {
    id: "cron-2",
    schedule: "0 2 * * *",
    scheduleLabel: "Setiap hari pukul 02:00",
    command: "/usr/bin/php /users/cn_369522/public_html/wp-cron.php --quiet",
    isActive: true,
    lastRunAt: "24 Nov 2026 02:00",
    lastStatus: "Berhasil",
  },
  {
    id: "cron-3",
    schedule: "0 3 * * 0",
    scheduleLabel: "Setiap Minggu pukul 03:00",
    command: "/bin/sh /users/cn_369522/scripts/cleanup-tmp.sh",
    isActive: false,
    lastRunAt: "17 Nov 2026 03:00",
    lastStatus: "Menunggu",
  },
];

export const PANEL_MARIADB_DEMO: PanelMariaDbData = {
  prefix: "cn_369522_",
  dbHost: "localhost",
  dbPort: 3306,
  engineVersion: "MariaDB 10.11 LTS (hosting-server)",
  databases: [
    {
      id: "db-1",
      name: "cn_369522_main",
      sizeMb: 28.4,
      tableCount: 24,
      assignedUsers: ["cn_369522_app"],
      charset: "utf8mb4_unicode_ci",
      createdAt: "20 Nov 2026",
    },
    {
      id: "db-2",
      name: "cn_369522_shop",
      sizeMb: 12.1,
      tableCount: 16,
      assignedUsers: ["cn_369522_app", "cn_369522_ro"],
      charset: "utf8mb4_unicode_ci",
      createdAt: "22 Nov 2026",
    },
  ],
  users: [
    {
      id: "dbu-1",
      username: "cn_369522_app",
      host: "localhost",
      databases: ["cn_369522_main", "cn_369522_shop"],
      privileges: "ALL PRIVILEGES",
      createdAt: "20 Nov 2026",
    },
    {
      id: "dbu-2",
      username: "cn_369522_ro",
      host: "localhost",
      databases: ["cn_369522_shop"],
      privileges: "READ ONLY",
      createdAt: "22 Nov 2026",
    },
  ],
};
