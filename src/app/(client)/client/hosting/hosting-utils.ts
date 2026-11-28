import {
  CLIENT_HOSTING_NAMESERVERS_DEMO,
  CLIENT_HOSTING_SERVICES_DEMO,
  type ClientHostingService,
} from "@/types";

export const CLIENT_HOSTING_NAMESERVERS = CLIENT_HOSTING_NAMESERVERS_DEMO;
export const CLIENT_HOSTING_SERVICES = CLIENT_HOSTING_SERVICES_DEMO;

export function filterClientHostingServices(
  services: ClientHostingService[],
  query: string,
): ClientHostingService[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return services;
  return services.filter(
    (item) =>
      item.packageName.toLowerCase().includes(normalized) ||
      item.domain.toLowerCase().includes(normalized) ||
      item.panelUsername.toLowerCase().includes(normalized) ||
      item.orderNo.toLowerCase().includes(normalized),
  );
}
