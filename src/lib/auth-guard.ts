import type { Role } from "@/types";

export interface AuthGuardInput {
  pathname: string;
  hasSsoTicket: boolean;
  hasToken: boolean;
  role?: Role | string;
  hasPanelToken: boolean;
  enabled: boolean;
}

// shortcut: middleware checks cookie presence & role only; backend Go verifies JWT signature on every API call.
export function resolveAuthRedirect(input: AuthGuardInput): string | null {
  if (!input.enabled) return null;

  const { pathname, hasSsoTicket, hasToken, role, hasPanelToken } = input;
  const isAdmin = role === "admin";

  if (pathname === "/login" || pathname === "/register") {
    if (!hasToken) return null;
    return isAdmin ? "/admin" : "/client";
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!hasToken) return `/login?next=${encodeURIComponent(pathname)}`;
    return isAdmin ? null : "/client";
  }

  if (pathname === "/client" || pathname.startsWith("/client/")) {
    if (!hasToken) return `/login?next=${encodeURIComponent(pathname)}`;
    return null;
  }

  if (pathname === "/panel" || pathname.startsWith("/panel/")) {
    if (hasPanelToken || hasToken || hasSsoTicket) return null;
    return `/login?next=${encodeURIComponent(pathname)}`;
  }

  return null;
}
