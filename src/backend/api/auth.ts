import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/backend/config/env";

const COOKIE = "em_admin";
const MAX_AGE = 60 * 60 * 8;

const sign = (value: string) =>
  createHmac("sha256", `${env.adminEmail}:${env.adminPassword}`).update(value).digest("hex");

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export function checkCredentials(email: string, password: string): boolean {
  if (!env.adminPassword) return false;
  const emailOk = same(email.trim().toLowerCase(), env.adminEmail);
  return same(password, env.adminPassword) && emailOk;
}

export function isAdmin(request: Request): boolean {
  if (!env.adminPassword) return false;
  const match = (request.headers.get("cookie") ?? "").match(
    /(?:^|;\s*)em_admin=(\d+)\.([a-f0-9]+)/,
  );
  if (!match) return false;
  const [, expires = "", signature = ""] = match;
  return Number(expires) > Date.now() && same(signature, sign(expires));
}

export function sessionCookie(request: Request, active: boolean): string {
  const expires = String(Date.now() + MAX_AGE * 1000);
  const value = active ? `${expires}.${sign(expires)}` : "";
  const secure =
    request.url.startsWith("https:") || request.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${active ? MAX_AGE : 0}${secure ? "; Secure" : ""}`;
}
