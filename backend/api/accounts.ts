import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import { hashPassword, verifyPassword } from "./password";

export const PERMISSIONS = ["products", "infrastructure", "quality", "enquiries"] as const;
export type Permission = (typeof PERMISSIONS)[number];
export type Role = "super" | "admin";

export interface Account {
  role: Role;
  email: string;
  name: string;
  passwordHash: string;
  permissions: Permission[];
  active: boolean;
  lastLoginAt: string | null;
}

/** What the browser may see about an account. */
export interface AccountView {
  role: Role;
  email: string;
  name: string;
  permissions: Permission[];
  active: boolean;
  lastLoginAt: string | null;
}

export class AccountError extends Error {}

const COOKIES: Record<Role, string> = { super: "em_super", admin: "em_admin" };
const MAX_AGE = 60 * 60 * 8;
const MIN_PASSWORD = 10;

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

export const view = ({ passwordHash: _hash, ...rest }: Account): AccountView => rest;

export const can = (account: Account, permission: Permission) =>
  account.role === "super" || account.permissions.includes(permission);

export function parsePermissions(raw: unknown): Permission[] {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw ?? "").split(",");
  return PERMISSIONS.filter((p) => list.map((x) => x.trim()).includes(p));
}

function toAccount(role: Role, row: RowDataPacket): Account {
  return {
    role,
    email: String(row["email"]),
    name: role === "super" ? "Super admin" : String(row["name"] ?? ""),
    passwordHash: String(row["password_hash"]),
    permissions: role === "super" ? [...PERMISSIONS] : parsePermissions(row["permissions"]),
    active: role === "super" ? true : Number(row["active"]) === 1,
    lastLoginAt: row["last_login"] ? String(row["last_login"]) : null,
  };
}

const LAST_LOGIN = "DATE_FORMAT(last_login_at, '%Y-%m-%d %H:%i') AS last_login";

export async function findAccount(db: Pool, role: Role, email: string): Promise<Account | null> {
  const sql =
    role === "super"
      ? `SELECT email, password_hash, ${LAST_LOGIN} FROM \`super_admins\` WHERE email = ?`
      : `SELECT email, name, password_hash, permissions, active, ${LAST_LOGIN} FROM \`admins\` WHERE email = ?`;
  const [rows] = await db.query<RowDataPacket[]>(sql, [normaliseEmail(email)]);
  return rows[0] ? toAccount(role, rows[0]) : null;
}

const table = (role: Role) => (role === "super" ? "`super_admins`" : "`admins`");

/** Saves the super admin with a hashed password, unless that email is already in the table. */
export async function ensureSuperAdmin(db: Pool, email: string, password: string): Promise<void> {
  if (!email.trim() || !password) return;
  if (await findAccount(db, "super", email)) return;
  await db.query("INSERT INTO `super_admins` (email, password_hash) VALUES (?, ?)", [
    normaliseEmail(email),
    await hashPassword(password),
  ]);
}

/** Returns the account if the password matches and the account is active. */
export async function checkCredentials(
  db: Pool,
  role: Role,
  email: string,
  password: string,
): Promise<Account | null> {
  const account = await findAccount(db, role, email);
  if (!account || !account.active || !(await verifyPassword(password, account.passwordHash))) {
    return null;
  }
  await db.query(`UPDATE ${table(role)} SET last_login_at = CURRENT_TIMESTAMP WHERE email = ?`, [
    account.email,
  ]);
  return account;
}

export async function setPassword(
  db: Pool,
  role: Role,
  email: string,
  password: string,
): Promise<void> {
  if (password.length < MIN_PASSWORD) {
    throw new AccountError(`The password needs at least ${MIN_PASSWORD} characters.`);
  }
  await db.query(`UPDATE ${table(role)} SET password_hash = ? WHERE email = ?`, [
    await hashPassword(password),
    normaliseEmail(email),
  ]);
}

// ---- Admin accounts, managed by a super admin -------------------------------------------

export async function listAdmins(db: Pool): Promise<AccountView[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT email, name, password_hash, permissions, active, ${LAST_LOGIN}
     FROM \`admins\` ORDER BY created_at ASC`,
  );
  return rows.map((row) => view(toAccount("admin", row)));
}

export interface AdminInput {
  email?: string;
  name?: string;
  password?: string;
  permissions?: unknown;
  active?: boolean;
}

export async function createAdmin(db: Pool, input: AdminInput, createdBy: string) {
  const email = normaliseEmail(input.email ?? "");
  const name = (input.name ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AccountError("Enter a valid email.");
  if (!name) throw new AccountError("Enter the admin's name.");
  if ((input.password ?? "").length < MIN_PASSWORD) {
    throw new AccountError(`The password needs at least ${MIN_PASSWORD} characters.`);
  }
  if ((await findAccount(db, "admin", email)) || (await findAccount(db, "super", email))) {
    throw new AccountError("An account with this email already exists.");
  }
  await db.query(
    `INSERT INTO \`admins\` (email, name, password_hash, permissions, active, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      email,
      name.slice(0, 160),
      await hashPassword(input.password!),
      parsePermissions(input.permissions).join(","),
      input.active === false ? 0 : 1,
      createdBy,
    ],
  );
  return view((await findAccount(db, "admin", email))!);
}

export async function updateAdmin(db: Pool, email: string, input: AdminInput) {
  const existing = await findAccount(db, "admin", email);
  if (!existing) throw new AccountError("No admin with this email.");
  const sets: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) {
    if (!input.name.trim()) throw new AccountError("Enter the admin's name.");
    sets.push("name = ?");
    params.push(input.name.trim().slice(0, 160));
  }
  if (input.permissions !== undefined) {
    sets.push("permissions = ?");
    params.push(parsePermissions(input.permissions).join(","));
  }
  if (input.active !== undefined) {
    sets.push("active = ?");
    params.push(input.active ? 1 : 0);
  }
  if (sets.length) {
    params.push(existing.email);
    await db.query(`UPDATE \`admins\` SET ${sets.join(", ")} WHERE email = ?`, params);
  }
  // A new password also ends the admin's open sessions (they are signed with the old hash).
  if (input.password) await setPassword(db, "admin", existing.email, input.password);
  return view((await findAccount(db, "admin", existing.email))!);
}

export async function deleteAdmin(db: Pool, email: string): Promise<void> {
  await db.query("DELETE FROM `admins` WHERE email = ?", [normaliseEmail(email)]);
}

// ---- Sessions -------------------------------------------------------------------------

// The stored hash is part of the signing key, so a password change ends every old session.
const sign = (account: Account, payload: string) =>
  createHmac("sha256", `${account.role}:${account.email}:${account.passwordHash}`)
    .update(payload)
    .digest("hex");

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export function hasSessionCookie(request: Request): boolean {
  return /(?:^|;\s*)em_(?:super|admin)=\d/.test(request.headers.get("cookie") ?? "");
}

async function accountFromCookie(db: Pool, request: Request, role: Role) {
  const match = (request.headers.get("cookie") ?? "").match(
    new RegExp(`(?:^|;\\s*)${COOKIES[role]}=(\\d+)\\.([A-Za-z0-9_-]+)\\.([a-f0-9]+)`),
  );
  if (!match) return null;
  const [, expires = "", encodedEmail = "", signature = ""] = match;
  if (Number(expires) <= Date.now()) return null;
  const email = Buffer.from(encodedEmail, "base64url").toString("utf8");
  const account = await findAccount(db, role, email);
  if (!account?.active) return null;
  return same(signature, sign(account, `${expires}.${account.email}`)) ? account : null;
}

/** The signed-in account, read fresh from the database so edits and deactivation apply at once. */
export async function currentAccount(db: Pool, request: Request): Promise<Account | null> {
  return (
    (await accountFromCookie(db, request, "super")) ??
    (await accountFromCookie(db, request, "admin"))
  );
}

export function sessionCookie(request: Request, role: Role, account: Account | null): string {
  const expires = String(Date.now() + MAX_AGE * 1000);
  const value = account
    ? `${expires}.${Buffer.from(account.email).toString("base64url")}.${sign(account, `${expires}.${account.email}`)}`
    : "";
  const secure =
    request.url.startsWith("https:") || request.headers.get("x-forwarded-proto") === "https";
  return `${COOKIES[role]}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${account ? MAX_AGE : 0}${secure ? "; Secure" : ""}`;
}

export const clearSessionCookies = (request: Request) => [
  sessionCookie(request, "super", null),
  sessionCookie(request, "admin", null),
];
