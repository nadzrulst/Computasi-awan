import { NextResponse, type NextRequest } from "next/server";
import { resolveAuthRedirect } from "@/lib/auth-guard";

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const redirectPath = resolveAuthRedirect({
    pathname,
    hasSsoTicket: searchParams.has("sst"),
    hasToken: Boolean(request.cookies.get("cn_token")?.value),
    role: request.cookies.get("cn_role")?.value,
    hasPanelToken: Boolean(request.cookies.get("cn_panel_token")?.value),
    enabled: process.env.AUTH_GUARD_ENABLED === "true",
  });

  if (redirectPath) {
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/panel/:path*", "/login", "/register"],
};
