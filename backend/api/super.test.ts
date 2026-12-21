import type { Pool } from "mysql2/promise";
import { describe, expect, it } from "vitest";
import {
  checkSuperCredentials,
  currentSuperAdmin,
  ensureSuperAdmin,
  findSuperAdmin,
  setSuperPassword,
  superSessionCookie,
} from "./super";

/** Just enough of a mysql2 pool to hold the super_admins table in memory. */
function fakeDb() {
  const rows = new Map<string, { password_hash: string; last_login: string | null }>();
  const query = async (sql: string, params: string[] = []) => {
    if (sql.startsWith("SELECT")) {
      const row = rows.get(params[0]!);
      return [row ? [{ email: params[0], ...row }] : []];
    }
    if (sql.startsWith("INSERT"))
      rows.set(params[0]!, { password_hash: params[1]!, last_login: null });
    else if (sql.includes("password_hash = ?")) rows.get(params[1]!)!.password_hash = params[0]!;
    else rows.get(params[0]!)!.last_login = "2026-12-21 12:00";
    return [[]];
  };
  return { db: { query } as unknown as Pool, rows };
}

const request = (cookie = "") =>
  new Request("https://elegantmetals.in/api/super/session", { headers: { cookie } });
const cookieValue = (setCookie: string) => setCookie.split(";")[0]!;

describe("super admin", () => {
  it("stores only a hash and signs in with the saved password", async () => {
    const { db, rows } = fakeDb();
    await ensureSuperAdmin(db, " Boss@Example.com ", "Correct-Horse-1");

    const saved = rows.get("boss@example.com")!.password_hash;
    expect(saved).toMatch(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
    expect(saved).not.toContain("Correct-Horse-1");

    expect(await checkSuperCredentials(db, "boss@example.com", "wrong-password")).toBeNull();
    expect(await checkSuperCredentials(db, "BOSS@example.com", "Correct-Horse-1")).not.toBeNull();
  });

  it("does not overwrite a password already in the database", async () => {
    const { db, rows } = fakeDb();
    await ensureSuperAdmin(db, "boss@example.com", "first-password");
    const first = rows.get("boss@example.com")!.password_hash;
    await ensureSuperAdmin(db, "boss@example.com", "other-password");
    expect(rows.get("boss@example.com")!.password_hash).toBe(first);
  });

  it("accepts its session cookie until the password changes", async () => {
    const { db } = fakeDb();
    await ensureSuperAdmin(db, "boss@example.com", "first-password");
    const admin = (await findSuperAdmin(db, "boss@example.com"))!;
    const cookie = cookieValue(superSessionCookie(request(), admin));

    expect(await currentSuperAdmin(db, request(cookie))).not.toBeNull();
    expect(
      await currentSuperAdmin(
        db,
        request(cookie.slice(0, -1) + (cookie.endsWith("0") ? "1" : "0")),
      ),
    ).toBeNull();
    expect(await currentSuperAdmin(db, request())).toBeNull();

    await setSuperPassword(db, "boss@example.com", "second-password");
    expect(await currentSuperAdmin(db, request(cookie))).toBeNull();
  });
});
