import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "em_super";
const MAX_AGE = 60 * 60 * 8;

export interface SuperAdmin {
  email: string;
  passwordHash: string;
  lastLoginAt: string | null;
}

const normalise = (email: string) => email.trim().toLowerCase();

// The stored hash is the signing key, so changing the password ends every old session.
const sign = (admin: SuperAdmin, payload: string) =>
  createHmac("sha256", `${admin.email}:${admin.passwordHash}`).update(payload).digest("hex");

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export async function findSuperAdmin(db: Pool, email: string): Promise<SuperAdmin | null> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT email, password_hash, DATE_FORMAT(last_login_at, '%Y-%m-%d %H:%i') AS last_login
     FROM \`super_admins\` WHERE email = ?`,
    [normalise(email)],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    email: String(row["email"]),
    passwordHash: String(row["password_hash"]),
    lastLoginAt: row["last_login"] ? String(row["last_login"]) : null,
  };
}

/** Saves the super admin with a hashed password, unless that email is already in the table. */
export async function ensureSuperAdmin(db: Pool, email: string, password: string): Promise<void> {
  if (!email.trim() || !password) return;
  if (await findSuperAdmin(db, email)) return;
  await db.query("INSERT INTO `super_admins` (email, password_hash) VALUES (?, ?)", [
    normalise(email),
    await hashPassword(password),
  ]);
}

export async function checkSuperCredentials(
  db: Pool,
  email: string,
  password: string,
): Promise<SuperAdmin | null> {
  const admin = await findSuperAdmin(db, email);
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) return null;
  await db.query("UPDATE `super_admins` SET last_login_at = CURRENT_TIMESTAMP WHERE email = ?", [
    admin.email,
  ]);
  return admin;
}

export async function setSuperPassword(db: Pool, email: string, password: string): Promise<void> {
  await db.query("UPDATE `super_admins` SET password_hash = ? WHERE email = ?", [
    await hashPassword(password),
    normalise(email),
  ]);
}

export function hasSuperCookie(request: Request): boolean {
  return /(?:^|;\s*)em_super=\d/.test(request.headers.get("cookie") ?? "");
}

export async function currentSuperAdmin(db: Pool, request: Request): Promise<SuperAdmin | null> {
  const match = (request.headers.get("cookie") ?? "").match(
    /(?:^|;\s*)em_super=(\d+)\.([A-Za-z0-9_-]+)\.([a-f0-9]+)/,
  );
  if (!match) return null;
  const [, expires = "", encodedEmail = "", signature = ""] = match;
  if (Number(expires) <= Date.now()) return null;
  const admin = await findSuperAdmin(db, Buffer.from(encodedEmail, "base64url").toString("utf8"));
  if (!admin) return null;
  return same(signature, sign(admin, `${expires}.${admin.email}`)) ? admin : null;
}

export function superSessionCookie(request: Request, admin: SuperAdmin | null): string {
  const expires = String(Date.now() + MAX_AGE * 1000);
  const value = admin
    ? `${expires}.${Buffer.from(admin.email).toString("base64url")}.${sign(admin, `${expires}.${admin.email}`)}`
    : "";
  const secure =
    request.url.startsWith("https:") || request.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${admin ? MAX_AGE : 0}${secure ? "; Secure" : ""}`;
}
