import assert from "node:assert/strict";
import test from "node:test";
import { resolveAuthRedirect } from "./auth-guard.ts";

test("bypass mode allows all routes while backend is not connected", () => {
  assert.equal(
    resolveAuthRedirect({
      pathname: "/admin/servers",
      hasSsoTicket: false,
      hasToken: false,
      hasPanelToken: false,
      enabled: false,
    }),
    null,
  );
});

test("unauthenticated users are redirected to /login with next param", () => {
  assert.equal(
    resolveAuthRedirect({
      pathname: "/admin/hosting-orders",
      hasSsoTicket: false,
      hasToken: false,
      hasPanelToken: false,
      enabled: true,
    }),
    "/login?next=%2Fadmin%2Fhosting-orders",
  );
  assert.equal(
    resolveAuthRedirect({
      pathname: "/client/vps",
      hasSsoTicket: false,
      hasToken: false,
      hasPanelToken: false,
      enabled: true,
    }),
    "/login?next=%2Fclient%2Fvps",
  );
});

test("client role cannot access /admin and is redirected to /client", () => {
  assert.equal(
    resolveAuthRedirect({
      pathname: "/admin",
      hasSsoTicket: false,
      hasToken: true,
      role: "client",
      hasPanelToken: false,
      enabled: true,
    }),
    "/client",
  );
});

test("admin role can access /admin and is redirected away from /login", () => {
  assert.equal(
    resolveAuthRedirect({
      pathname: "/admin/vps-instances",
      hasSsoTicket: false,
      hasToken: true,
      role: "admin",
      hasPanelToken: false,
      enabled: true,
    }),
    null,
  );
  assert.equal(
    resolveAuthRedirect({
      pathname: "/login",
      hasSsoTicket: false,
      hasToken: true,
      role: "admin",
      hasPanelToken: false,
      enabled: true,
    }),
    "/admin",
  );
});

test("panel allows SSO ticket (?sst=) or panel cookie", () => {
  assert.equal(
    resolveAuthRedirect({
      pathname: "/panel",
      hasSsoTicket: true,
      hasToken: false,
      hasPanelToken: false,
      enabled: true,
    }),
    null,
  );
  assert.equal(
    resolveAuthRedirect({
      pathname: "/panel/dns",
      hasSsoTicket: false,
      hasToken: false,
      hasPanelToken: true,
      enabled: true,
    }),
    null,
  );
  assert.equal(
    resolveAuthRedirect({
      pathname: "/panel/dns",
      hasSsoTicket: false,
      hasToken: false,
      hasPanelToken: false,
      enabled: true,
    }),
    "/login?next=%2Fpanel%2Fdns",
  );
});
