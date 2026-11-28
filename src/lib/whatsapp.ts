import type { AdminVpsInstance, WaHostingAccountInfo } from "@/types";

export const CLOUDNOVA_DEFAULT_SERVER = {
  serverIp: "103.147.22.45 (NAT)",
  nameserver1: "ns1.cloudnova.id",
  nameserver2: "ns2.cloudnova.id",
  panelUrl: "https://panel.cloudnova.id",
  clientAreaUrl: "https://cloudnova.id/login",
} as const;

export function formatWhatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const normalized = formatWhatsappNumber(phone);
  const encoded = encodeURIComponent(message);
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function buildHostingAccountInfoBox(info: WaHostingAccountInfo): string {
  const lines = [
    "+===================================+",
    "| New Account Info — CloudNova      |",
    "+===================================+",
    `| Domain: ${info.domain}`,
    `| IP: ${info.serverIp}`,
    "| WebServer: OpenLiteSpeed",
    `| UserName: ${info.username}`,
    `| PassWord: ${info.password}`,
    `| HomeRoot: ${info.homeRoot}`,
    `| Quota: ${info.quotaLabel}`,
    `| NameServer1: ${info.nameserver1}`,
    `| NameServer2: ${info.nameserver2}`,
    `| Contact Email: ${info.contactEmail}`,
    `| Package: CloudNova_${info.packageName}`,
    "| Database: MariaDB (via Panel)",
    `| FTP Host: ftp.${info.domain} (Pure-FTPd)`,
    `| Panel Login: ${info.panelUrl}`,
    `| Client Area: ${info.clientAreaUrl}`,
  ];

  if (info.clientAreaEmail && info.clientAreaPassword) {
    lines.push(`| Client Email: ${info.clientAreaEmail}`);
    lines.push(`| Client Pass: ${info.clientAreaPassword}`);
  }

  lines.push("+===================================+");
  return lines.join("\n");
}

export function buildHostingNameserverMessage(nameserver1: string, nameserver2: string): string {
  return [
    "Set nameserver domain nya ke :",
    "",
    "ns1 :",
    nameserver1,
    "",
    "ns2 :",
    nameserver2,
  ].join("\n");
}

export function buildHostingFullWhatsappMessage(info: WaHostingAccountInfo): string {
  const greeting = info.customerName
    ? `Halo ${info.customerName}, akun Shared Hosting CloudNova Anda sudah aktif. Berikut detail login:`
    : "Akun Shared Hosting CloudNova Anda sudah aktif. Berikut detail login:";

  return [
    greeting,
    "",
    buildHostingAccountInfoBox(info),
    "",
    buildHostingNameserverMessage(info.nameserver1, info.nameserver2),
  ].join("\n");
}

export function buildVpsInstanceInfoBox(instance: AdminVpsInstance): string {
  const isLinux = instance.runtimeType === "lxd_linux";
  const accessCommand = isLinux
    ? `ssh ${instance.username}@${instance.publicIp} -p ${instance.natPort}`
    : `${instance.publicIp}:${instance.natPort}`;

  return [
    "+===================================+",
    "| New VPS Info — CloudNova          |",
    "+===================================+",
    `| Container/VM: ${instance.containerName}`,
    `| OS: ${instance.osImage}`,
    `| Package: ${instance.packageName}`,
    `| Specs: ${instance.vcpuLimit} vCPU · ${instance.ramGbLimit} GB RAM · ${instance.diskGbLimit} GB Disk`,
    `| Host IP (NAT): ${instance.publicIp}`,
    `| ${isLinux ? "SSH Port" : "RDP Port"}: ${instance.natPort}`,
    `| Internal IP: ${instance.internalIp}`,
    `| Username: ${instance.username}`,
    `| Password: ${instance.password}`,
    `| ${isLinux ? "SSH Command" : "RDP Target"}: ${accessCommand}`,
    `| Client Area: ${CLOUDNOVA_DEFAULT_SERVER.clientAreaUrl}`,
    `| Active Until: ${instance.dueAt}`,
    "+===================================+",
  ].join("\n");
}

export function buildVpsInstanceWhatsappMessage(instance: AdminVpsInstance): string {
  const isLinux = instance.runtimeType === "lxd_linux";
  const connectNote = isLinux
    ? `Login via terminal/PuTTY dengan perintah:\nssh ${instance.username}@${instance.publicIp} -p ${instance.natPort}`
    : `Sambungkan via Remote Desktop Connection ke:\n${instance.publicIp}:${instance.natPort}`;

  return [
    `Halo ${instance.customerName}, layanan VPS CloudNova Anda sudah aktif. Berikut detail login:`,
    "",
    buildVpsInstanceInfoBox(instance),
    "",
    connectNote,
    "",
    "Disarankan segera mengganti password setelah login pertama. Terima kasih.",
  ].join("\n");
}
