import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import { env } from "@backend/config/env";
import { defaultProducts } from "@/data/content";
import { getDb } from "@database/connection";
import { migrate } from "@database/migrate";
import {
  AccountError,
  can,
  checkCredentials,
  clearSessionCookies,
  createAdmin,
  currentAccount,
  deleteAdmin,
  findAccount,
  hasSessionCookie,
  listAdmins,
  sessionCookie,
  setPassword,
  updateAdmin,
  view,
  type Account,
  type Permission,
  type Role,
} from "./accounts";
import {
  ContentError,
  ENTITIES,
  listChanges,
  listLive,
  reviewChange,
  submitChange,
  withdrawChange,
  writeLive,
  type Entity,
} from "./content";
import { MAX_UPLOAD_BYTES, MediaError, mediaResponse, saveMedia } from "./media";
import { verifyPassword } from "./password";

function json(status: number, payload: unknown, cookies: string[] = []): Response {
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return Response.json(payload, { status, headers });
}

async function readBody<T = Record<string, unknown>>(request: Request): Promise<T> {
  const raw = (await request.text()).trim();
  return (raw ? JSON.parse(raw) : {}) as T;
}

const failedLoginDelay = () => new Promise((resolve) => setTimeout(resolve, 1000));
const invalidLogin = () =>
  json(401, { error: "Invalid email or password. Please check your credentials." });

/** Only touches the database when the browser sent a session cookie. */
async function accountOf(request: Request): Promise<Account | null> {
  return hasSessionCookie(request) ? currentAccount(await getDb(), request) : null;
}

/** URL path of each content type, mapped to its entity and the permission it needs. */
const CONTENT_PATHS: Record<string, Entity> = {
  "/api/products": "products",
  "/api/infrastructure": "infrastructure",
  "/api/quality": "quality",
};

function contentRoute(pathname: string): { entity: Entity; id: string | null } | null {
  for (const [base, entity] of Object.entries(CONTENT_PATHS)) {
    if (pathname === base) return { entity, id: null };
    if (pathname.startsWith(`${base}/`)) {
      return { entity, id: decodeURIComponent(pathname.slice(base.length + 1)) };
    }
  }
  return null;
}

async function login(request: Request, roles: Role[]): Promise<Response> {
  const { email, password } = await readBody<{ email?: string; password?: string }>(request);
  const db = await getDb();
  for (const role of roles) {
    const account = await checkCredentials(db, role, email ?? "", password ?? "");
    if (account) {
      // Sign out of the other kind of account, so one browser holds one session.
      const other: Role = role === "super" ? "admin" : "super";
      return json(200, { authenticated: true, account: view(account) }, [
        sessionCookie(request, other, null),
        sessionCookie(request, role, account),
      ]);
    }
  }
  await failedLoginDelay();
  return invalidLogin();
}

export async function handleApiRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  try {
    // ---- Public ----------------------------------------------------------------------
    if (pathname.startsWith("/api/media/") && method === "GET") {
      const id = pathname.slice("/api/media/".length);
      if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) return json(404, { error: "Not found" });
      return mediaResponse(await getDb(), id);
    }

    if (pathname === "/api/health/db" && method === "GET") {
      const db = await getDb();
      const account = await accountOf(request);
      if (account?.role !== "super") return json(200, { connected: true });
      const [tables] = await db.query<RowDataPacket[]>(
        `SELECT TABLE_NAME, TABLE_ROWS FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME`,
        [env.db.name],
      );
      return json(200, {
        connected: true,
        database: env.db.name,
        tables: tables.map((t) => ({
          name: String(t["TABLE_NAME"]),
          rows: Number(t["TABLE_ROWS"] ?? 0),
        })),
      });
    }

    // ---- Sign in / out ---------------------------------------------------------------
    // /admin accepts admin and super admin accounts; /super only super admins.
    if (pathname === "/api/auth/login" && method === "POST") {
      return login(request, ["admin", "super"]);
    }
    if (pathname === "/api/super/login" && method === "POST") return login(request, ["super"]);
    if (
      (pathname === "/api/auth/logout" || pathname === "/api/super/logout") &&
      method === "POST"
    ) {
      return json(200, { authenticated: false }, clearSessionCookies(request));
    }
    if (
      (pathname === "/api/auth/session" || pathname === "/api/super/session") &&
      method === "GET"
    ) {
      const account = await accountOf(request);
      const allowed = account && (pathname === "/api/auth/session" || account.role === "super");
      return json(
        200,
        allowed ? { authenticated: true, account: view(account) } : { authenticated: false },
      );
    }

    // ---- Everything below needs a signed-in account (except the public reads) ---------
    const account = await accountOf(request);
    const content = contentRoute(pathname);

    if (content && method === "GET" && !content.id) {
      const db = await getDb();
      const signedIn = account && can(account, content.entity as Permission);
      return json(
        200,
        await listLive(db, content.entity, {
          q: url.searchParams.get("q") ?? "",
          status: url.searchParams.get("status") ?? "",
          activeOnly: !signedIn,
        }),
      );
    }

    if (pathname === "/api/enquiries" && method === "POST") {
      return createEnquiry(await getDb(), request);
    }

    if (!account) return json(401, { error: "Please sign in." });
    const db = await getDb();
    const superOnly = () => json(403, { error: "Only a super admin can do this." });
    const isSuper = account.role === "super";

    if (pathname === "/api/account/password" && method === "POST") {
      const { currentPassword, newPassword } = await readBody<{
        currentPassword?: string;
        newPassword?: string;
      }>(request);
      if (!(await verifyPassword(currentPassword ?? "", account.passwordHash))) {
        await failedLoginDelay();
        return json(401, { error: "The current password is not correct." });
      }
      await setPassword(db, account.role, account.email, newPassword ?? "");
      // The old cookie was signed with the old hash; issue one signed with the new hash.
      const updated = await findAccount(db, account.role, account.email);
      return json(
        200,
        { updated: true },
        updated ? [sessionCookie(request, account.role, updated)] : [],
      );
    }

    // ---- Website content: products, infrastructure, quality ----------------------------
    if (content) {
      if (!can(account, content.entity as Permission)) {
        return json(403, { error: `You do not have access to ${content.entity}.` });
      }
      if (pathname === "/api/products/reset" && method === "POST") {
        if (!isSuper) return superOnly();
        await db.query("DELETE FROM `products`");
        for (const product of defaultProducts) await writeLive(db, "products", "create", product);
        return json(200, { reset: true });
      }
      const action =
        method === "POST" && !content.id
          ? "create"
          : method === "PATCH" && content.id
            ? "update"
            : method === "DELETE" && content.id
              ? "delete"
              : null;
      if (action) {
        const input = action === "delete" ? {} : await readBody(request);
        const result = await submitChange(db, account, content.entity, action, content.id, input);
        return json("applied" in result ? 200 : 202, result);
      }
    }

    if (pathname === "/api/media" && method === "POST") {
      if (!ENTITIES.some((entity) => can(account, entity as Permission))) {
        return json(403, { error: "You do not have access to uploads." });
      }
      const size = Number(request.headers.get("content-length") ?? 0);
      if (size > MAX_UPLOAD_BYTES) return json(413, { error: "Images must be 5 MB or smaller." });
      const bytes = new Uint8Array(await request.arrayBuffer());
      const src = await saveMedia(
        db,
        bytes,
        request.headers.get("content-type") ?? "",
        account.email,
      );
      return json(201, { src });
    }

    // ---- Approval queue ---------------------------------------------------------------
    if (pathname === "/api/changes" && method === "GET") {
      return json(
        200,
        await listChanges(db, {
          status: url.searchParams.get("status") ?? "",
          // Admins see only their own requests.
          ...(isSuper ? {} : { requestedBy: account.email }),
        }),
      );
    }
    const changeMatch = pathname.match(/^\/api\/changes\/([A-Z0-9-]+)(?:\/(approve|reject))?$/);
    if (changeMatch) {
      const [, id = "", decision] = changeMatch;
      if (decision && method === "POST") {
        if (!isSuper) return superOnly();
        const { note } = await readBody<{ note?: string }>(request);
        return json(200, await reviewChange(db, account, id, decision === "approve", note ?? ""));
      }
      if (!decision && method === "DELETE") {
        await withdrawChange(db, account, id);
        return json(200, { withdrawn: id });
      }
    }

    // ---- Admin accounts (super admin only) ---------------------------------------------
    if (pathname === "/api/super/admins" || pathname.startsWith("/api/super/admins/")) {
      if (!isSuper) return superOnly();
      if (pathname === "/api/super/admins") {
        if (method === "GET") return json(200, await listAdmins(db));
        if (method === "POST")
          return json(201, await createAdmin(db, await readBody(request), account.email));
      } else {
        const email = decodeURIComponent(pathname.slice("/api/super/admins/".length));
        if (method === "PATCH")
          return json(200, await updateAdmin(db, email, await readBody(request)));
        if (method === "DELETE") {
          await deleteAdmin(db, email);
          return json(200, { deleted: email });
        }
      }
    }

    if (pathname === "/api/schema/sync" && method === "POST") {
      if (!isSuper) return superOnly();
      return json(200, { database: env.db.name, tables: await migrate(db) });
    }

    // ---- Enquiries ---------------------------------------------------------------------
    if (pathname === "/api/enquiries" || pathname.startsWith("/api/enquiries/")) {
      if (!can(account, "enquiries"))
        return json(403, { error: "You do not have access to enquiries." });
      return manageEnquiries(db, request, url);
    }

    return json(404, { error: `Unknown API route: ${method} ${pathname}` });
  } catch (error) {
    if (error instanceof ContentError) return json(error.status, { error: error.message });
    if (error instanceof AccountError || error instanceof MediaError) {
      return json(400, { error: error.message });
    }
    if (error instanceof SyntaxError)
      return json(400, { error: "The request was not valid JSON." });
    console.error("[api]", error);
    return json(500, { error: "Database operation failed" });
  }
}

async function createEnquiry(db: Pool, request: Request): Promise<Response> {
  const body = await readBody<{
    name?: string;
    companyName?: string;
    email?: string;
    phone?: string;
    product?: string;
    size?: string;
    quantity?: string;
    message?: string;
  }>(request);

  const id = `ENQ-${randomUUID().slice(0, 8).toUpperCase()}`;
  const name = (body.name ?? "").trim();
  const companyName = (body.companyName ?? "").trim();
  const email = (body.email ?? "").trim();
  if (!name || !companyName || !email) {
    return json(400, { error: "Name, company name, and email are required" });
  }
  const phone = (body.phone ?? "").trim();
  const product = (body.product ?? "Other").trim();
  const size = (body.size ?? "").trim();
  const quantity = (body.quantity ?? "").trim();
  const message = (body.message ?? "").trim();

  await db.query(
    `INSERT INTO \`enquiries\` (id, name, company_name, email, phone, product, size, quantity, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
    [id, name, companyName, email, phone, product, size, quantity, message],
  );
  return json(201, {
    id,
    name,
    companyName,
    email,
    phone,
    product,
    size,
    quantity,
    message,
    status: "New",
    createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
  });
}

async function manageEnquiries(db: Pool, request: Request, url: URL): Promise<Response> {
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  if (pathname === "/api/enquiries" && method === "GET") {
    const status = (url.searchParams.get("status") ?? "").trim();
    const q = (url.searchParams.get("q") ?? "").trim();
    const where: string[] = [];
    const params: unknown[] = [];

    if (status && status !== "All") {
      where.push("status = ?");
      params.push(status);
    }
    if (q) {
      where.push("(id LIKE ? OR name LIKE ? OR company_name LIKE ? OR product LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }

    const sql = `SELECT id, name, company_name, email, phone, product, size, quantity, message, status,
                        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS created_at_fmt
                 FROM \`enquiries\`
                 ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
                 ORDER BY created_at DESC, id DESC`;
    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return json(
      200,
      rows.map((r) => ({
        id: String(r["id"]),
        name: String(r["name"]),
        companyName: String(r["company_name"]),
        email: String(r["email"]),
        phone: String(r["phone"]),
        product: String(r["product"]),
        size: String(r["size"]),
        quantity: String(r["quantity"]),
        message: String(r["message"]),
        status: String(r["status"]),
        createdAt: String(r["created_at_fmt"] ?? ""),
      })),
    );
  }

  if (pathname.startsWith("/api/enquiries/")) {
    const id = decodeURIComponent(pathname.slice("/api/enquiries/".length));
    if (method === "PATCH") {
      const body = await readBody<{ status?: string }>(request);
      if (!body.status) return json(400, { error: "Status is required" });
      await db.query("UPDATE `enquiries` SET status = ? WHERE id = ?", [body.status, id]);
      return json(200, { updated: id, status: body.status });
    }
    if (method === "DELETE") {
      await db.query("DELETE FROM `enquiries` WHERE id = ?", [id]);
      return json(200, { deleted: id });
    }
  }

  return json(404, { error: `Unknown API route: ${method} ${pathname}` });
}
