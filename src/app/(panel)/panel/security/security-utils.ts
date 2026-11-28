import type { SecurityFirewallRule, SecurityPageData, SecuritySslDomain } from "@/types";

export const SECURITY_SSL_DOMAINS: SecuritySslDomain[] = [
  { host: "example.com", secured: true },
  { host: "www.example.com", secured: true },
  { host: "cpanel.example.com", secured: true },
  { host: "webmail.example.com", secured: true },
];

export const SECURITY_FIREWALL_RULES: SecurityFirewallRule[] = [
  {
    id: "modsec",
    label: "ModSecurity Web Application Firewall",
    badge: "Heuristic Filter",
    badgeVariant: "emerald",
    description:
      "Lindungi dari SQL injection, XSS, remote file inclusion, dan scraping bot jahat secara real-time.",
    defaultEnabled: true,
  },
  {
    id: "hotlink",
    label: "Hotlink Protection",
    badge: "Static Assets",
    badgeVariant: "slate",
    description:
      "Cegah situs eksternal direct-link dan mencuri bandwidth dari gambar, video, dan file statis Anda.",
    defaultEnabled: true,
  },
  {
    id: "privacy",
    label: "Directory Privacy (Password Protect)",
    badge: "HTTP Basic Auth",
    badgeVariant: "slate",
    description:
      "Wajibkan autentikasi HTTP Basic sebelum menyajikan direktori sensitif seperti /admin atau /backup.",
    defaultEnabled: false,
  },
];

export const SECURITY_PAGE_DATA: SecurityPageData = {
  certAuthority: "cPanel / Let's Encrypt (Sectigo Root)",
  renewalDate: "14 Feb 2027",
  renewalDaysLeft: 321,
  cipherSuite: "RSA 2048-bit / TLS 1.3 Active",
  sslDomains: SECURITY_SSL_DOMAINS,
  sshPort: 22,
  sshKeyCount: 2,
  firewallRules: SECURITY_FIREWALL_RULES,
  acmeDaemonVersion: "v2.14",
};

export function formatBlockedCount(count: number): string {
  return `Saat ini ${count} IP${count === 1 ? "" : ""} diblokir.`;
}

export function validateIpOrCidr(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Simple IPv4 or CIDR pattern check
  const ipPattern = /^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$|^(\d{1,3}\.){1,3}\*$/;
  return ipPattern.test(trimmed);
}
