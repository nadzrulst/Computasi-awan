import type { PanelSubdomain } from "@/types";

export const SUBDOMAIN_PARENT_DOMAINS = [
  "mygram.my.id",
  "portal-klien.my.id",
  "promo2026.net",
] as const;

export const INITIAL_SUBDOMAINS: PanelSubdomain[] = [
  {
    id: "sub-1",
    prefix: "api",
    parentDomain: "mygram.my.id",
    fqdn: "api.mygram.my.id",
    documentRoot: "/public_html/api",
    redirectTo: null,
    recordType: "A / CNAME Record",
    autoSslActive: true,
  },
  {
    id: "sub-2",
    prefix: "cdn",
    parentDomain: "mygram.my.id",
    fqdn: "cdn.mygram.my.id",
    documentRoot: "/public_html/cdn",
    redirectTo: null,
    recordType: "A / CNAME Record",
    autoSslActive: true,
  },
  {
    id: "sub-3",
    prefix: "dev",
    parentDomain: "portal-klien.my.id",
    fqdn: "dev.portal-klien.my.id",
    documentRoot: "/portal-klien.my.id/dev",
    redirectTo: null,
    recordType: "A / CNAME Record",
    autoSslActive: true,
  },
];

export function computeSubdomainRoot(prefix: string, parentDomain: string): string {
  const cleanPrefix = prefix.trim().toLowerCase() || "subdomain-baru";
  if (parentDomain === "mygram.my.id") {
    return `/public_html/${cleanPrefix}`;
  }
  return `/${parentDomain}/${cleanPrefix}`;
}
