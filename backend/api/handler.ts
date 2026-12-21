import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { env } from "@backend/config/env";
import { products as defaultProducts } from "@/data/products";
import { getDb } from "@database/connection";
import { migrate } from "@database/migrate";
import { checkCredentials, isAdmin, sessionCookie } from "./auth";
import { verifyPassword } from "./password";
import {
  checkSuperCredentials,
  currentSuperAdmin,
  findSuperAdmin,
  hasSuperCookie,
  setSuperPassword,
  superSessionCookie,
  type SuperAdmin,
} from "./super";

function json(status: number, payload: unknown, cookies: string[] = []): Response {
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return Response.json(payload, { status, headers });
}

const failedLoginDelay = () => new Promise((resolve) => setTimeout(resolve, 1000));

/** Only touches the database when the browser sent a super admin cookie. */
async function superAdminOf(request: Request): Promise<SuperAdmin | null> {
  return hasSuperCookie(request) ? currentSuperAdmin(await getDb(), request) : null;
}

async function readBody<T = Record<string, unknown>>(request: Request): Promise<T> {
  const raw = (await request.text()).trim();
  return (raw ? JSON.parse(raw) : {}) as T;
}

/** Everything else needs a signed-in admin. */
function isPublic(method: string, pathname: string): boolean {
  if (method === "GET") {
    return ["/api/health/db", "/api/products", "/api/infrastructure"].includes(pathname);
  }
  return method === "POST" && pathname === "/api/enquiries";
}

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export async function handleApiRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  try {
    // A super admin is also an admin, so /admin accepts either session.
    if (pathname === "/api/auth/session" && method === "GET") {
      return json(200, { authenticated: isAdmin(request) || !!(await superAdminOf(request)) });
    }
    if (pathname === "/api/auth/logout" && method === "POST") {
      return json(200, { authenticated: false }, [
        sessionCookie(request, false),
        superSessionCookie(request, null),
      ]);
    }

    if (pathname === "/api/super/session" && method === "GET") {
      const superAdmin = await superAdminOf(request);
      if (!superAdmin) return json(200, { authenticated: false });
      return json(200, {
        authenticated: true,
        email: superAdmin.email,
        lastLoginAt: superAdmin.lastLoginAt,
      });
    }
    if (pathname === "/api/super/login" && method === "POST") {
      const { email, password } = await readBody<{ email?: string; password?: string }>(request);
      const superAdmin = await checkSuperCredentials(await getDb(), email ?? "", password ?? "");
      if (!superAdmin) {
        await failedLoginDelay();
        return json(401, { error: "Invalid email or password. Please check your credentials." });
      }
      return json(200, { authenticated: true, email: superAdmin.email }, [
        superSessionCookie(request, superAdmin),
      ]);
    }
    if (pathname === "/api/super/logout" && method === "POST") {
      return json(200, { authenticated: false }, [superSessionCookie(request, null)]);
    }
    if (pathname === "/api/super/password" && method === "POST") {
      const superAdmin = await superAdminOf(request);
      if (!superAdmin) return json(401, { error: "Super admin login required" });
      const { currentPassword, newPassword } = await readBody<{
        currentPassword?: string;
        newPassword?: string;
      }>(request);
      if (!newPassword || newPassword.length < 10) {
        return json(400, { error: "The new password needs at least 10 characters." });
      }
      if (!(await verifyPassword(currentPassword ?? "", superAdmin.passwordHash))) {
        await failedLoginDelay();
        return json(401, { error: "The current password is not correct." });
      }
      const db = await getDb();
      await setSuperPassword(db, superAdmin.email, newPassword);
      // The old cookie was signed with the old hash; issue one signed with the new hash.
      const updated = await findSuperAdmin(db, superAdmin.email);
      return json(200, { updated: true }, updated ? [superSessionCookie(request, updated)] : []);
    }
    if (pathname === "/api/auth/login" && method === "POST") {
      if (!env.adminPassword) {
        return json(503, { error: "Set ADMIN_PASSWORD on the server to enable admin login." });
      }
      const { email, password } = await readBody<{ email?: string; password?: string }>(request);
      if (!checkCredentials(email ?? "", password ?? "")) {
        await failedLoginDelay();
        return json(401, { error: "Invalid email or password. Please check your credentials." });
      }
      return json(200, { authenticated: true }, [sessionCookie(request, true)]);
    }

    const admin = isAdmin(request) || !!(await superAdminOf(request));
    if (!admin && !isPublic(method, pathname)) {
      return json(401, { error: "Admin login required" });
    }

    const db = await getDb();

    // 1. Database health & schema inspection
    if (pathname === "/api/health/db" && method === "GET") {
      const [tables] = await db.query<RowDataPacket[]>(
        `SELECT TABLE_NAME, TABLE_ROWS
         FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = ?
         ORDER BY TABLE_NAME`,
        [env.db.name],
      );
      if (!admin) return json(200, { connected: true });
      return json(200, {
        connected: true,
        database: env.db.name,
        tables: tables.map((t) => ({
          name: String(t["TABLE_NAME"]),
          rows: Number(t["TABLE_ROWS"] ?? 0),
        })),
      });
    }

    // 2. Manual schema sync
    if (pathname === "/api/schema/sync" && method === "POST") {
      return json(200, { database: env.db.name, tables: await migrate(db) });
    }

    // 3. Products CRUD + Filter
    if (pathname === "/api/products" && method === "GET") {
      const q = (url.searchParams.get("q") ?? "").trim();
      const category = (url.searchParams.get("category") ?? "").trim();
      const where: string[] = [];
      const params: unknown[] = [];

      if (category && category !== "All") {
        where.push("category = ?");
        params.push(category);
      }
      if (q) {
        where.push("(heading LIKE ? OR title LIKE ? OR category LIKE ? OR description LIKE ?)");
        const like = `%${q}%`;
        params.push(like, like, like, like);
      }

      const sql = `SELECT slug, title, heading, category, description, sizes_json, image, alt, created_at, updated_at
                   FROM \`products\`
                   ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
                   ORDER BY created_at ASC`;
      const [rows] = await db.query<RowDataPacket[]>(sql, params);
      return json(
        200,
        rows.map((r) => ({
          slug: String(r["slug"]),
          title: String(r["title"]),
          heading: String(r["heading"]),
          category: String(r["category"]),
          description: String(r["description"]),
          sizes: parseJsonArray(r["sizes_json"]),
          image: String(r["image"]),
          alt: String(r["alt"]),
        })),
      );
    }

    if (pathname === "/api/products" && method === "POST") {
      const body = await readBody<{
        slug?: string;
        title?: string;
        heading?: string;
        category?: string;
        description?: string;
        sizes?: string[];
        image?: string;
        alt?: string;
      }>(request);

      const title = (body.title ?? "").trim();
      const heading = (body.heading ?? title).trim();
      if (!title) return json(400, { error: "Product title is required" });

      const slug =
        (body.slug ?? title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `product-${Date.now()}`;
      const category = (body.category ?? "Steel section").trim();
      const description = (body.description ?? `${heading} industrial steel product.`).trim();
      const sizes = Array.isArray(body.sizes) && body.sizes.length > 0 ? body.sizes : ["Standard"];
      const image = body.image || defaultProducts[0]!.image;
      const alt = body.alt || heading;

      await db.query(
        `INSERT INTO \`products\` (slug, title, heading, category, description, sizes_json, image, alt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           heading = VALUES(heading),
           category = VALUES(category),
           description = VALUES(description),
           sizes_json = VALUES(sizes_json),
           image = VALUES(image),
           alt = VALUES(alt)`,
        [slug, title, heading, category, description, JSON.stringify(sizes), image, alt],
      );
      return json(201, { slug, title, heading, category, description, sizes, image, alt });
    }

    if (pathname === "/api/products/reset" && method === "POST") {
      await db.query("DELETE FROM `products`");
      for (const item of defaultProducts) {
        await db.query(
          `INSERT INTO \`products\` (slug, title, heading, category, description, sizes_json, image, alt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.slug,
            item.title,
            item.heading,
            item.category,
            item.description,
            JSON.stringify(item.sizes),
            item.image,
            item.alt,
          ],
        );
      }
      return json(200, { reset: true });
    }

    if (pathname.startsWith("/api/products/")) {
      const slug = decodeURIComponent(pathname.slice("/api/products/".length));
      if (method === "PATCH") {
        const body = await readBody<{
          title?: string;
          heading?: string;
          category?: string;
          description?: string;
          sizes?: string[];
        }>(request);

        const sets: string[] = [];
        const params: unknown[] = [];
        if (body.title !== undefined) {
          sets.push("title = ?");
          params.push(body.title.trim());
        }
        if (body.heading !== undefined) {
          sets.push("heading = ?");
          params.push(body.heading.trim());
        }
        if (body.category !== undefined) {
          sets.push("category = ?");
          params.push(body.category.trim());
        }
        if (body.description !== undefined) {
          sets.push("description = ?");
          params.push(body.description.trim());
        }
        if (body.sizes !== undefined) {
          sets.push("sizes_json = ?");
          params.push(JSON.stringify(body.sizes));
        }
        if (sets.length === 0) return json(400, { error: "No fields to update" });
        params.push(slug);
        await db.query(`UPDATE \`products\` SET ${sets.join(", ")} WHERE slug = ?`, params);
        return json(200, { updated: slug });
      }
      if (method === "DELETE") {
        await db.query("DELETE FROM `products` WHERE slug = ?", [slug]);
        return json(200, { deleted: slug });
      }
    }

    // 4. Infrastructure CRUD + Filter
    if (pathname === "/api/infrastructure" && method === "GET") {
      const status = (url.searchParams.get("status") ?? "").trim();
      const q = (url.searchParams.get("q") ?? "").trim();
      const where: string[] = [];
      const params: unknown[] = [];

      if (status && status !== "All") {
        where.push("status = ?");
        params.push(status);
      }
      if (q) {
        where.push("(id LIKE ? OR label LIKE ? OR category LIKE ?)");
        const like = `%${q}%`;
        params.push(like, like, like);
      }

      const sql = `SELECT id, label, category, src, alt, status
                   FROM \`infrastructure_assets\`
                   ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
                   ORDER BY id ASC`;
      const [rows] = await db.query<RowDataPacket[]>(sql, params);
      return json(
        200,
        rows.map((r) => ({
          id: String(r["id"]),
          label: String(r["label"]),
          category: String(r["category"]),
          src: String(r["src"]),
          alt: String(r["alt"]),
          status: String(r["status"]) === "Draft" ? "Draft" : "Active",
        })),
      );
    }

    if (pathname === "/api/infrastructure" && method === "POST") {
      const body = await readBody<{
        id?: string;
        label?: string;
        category?: string;
        src?: string;
        alt?: string;
        status?: "Active" | "Draft";
      }>(request);
      const label = (body.label ?? "").trim();
      if (!label) return json(400, { error: "Label is required" });
      const id = (body.id ?? `INF-${Math.floor(10 + Math.random() * 89)}`).trim();
      const category = (body.category ?? "Stockyard bay").trim();
      const src = body.src || defaultProducts[0]!.image;
      const alt = body.alt || label;
      const status = body.status === "Draft" ? "Draft" : "Active";

      await db.query(
        `INSERT INTO \`infrastructure_assets\` (id, label, category, src, alt, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, label, category, src, alt, status],
      );
      return json(201, { id, label, category, src, alt, status });
    }

    if (pathname.startsWith("/api/infrastructure/")) {
      const id = decodeURIComponent(pathname.slice("/api/infrastructure/".length));
      if (method === "PATCH") {
        const body = await readBody<{
          label?: string;
          category?: string;
          status?: "Active" | "Draft";
        }>(request);
        const sets: string[] = [];
        const params: unknown[] = [];
        if (body.label !== undefined) {
          sets.push("label = ?");
          params.push(body.label.trim());
        }
        if (body.category !== undefined) {
          sets.push("category = ?");
          params.push(body.category.trim());
        }
        if (body.status !== undefined) {
          sets.push("status = ?");
          params.push(body.status);
        }
        if (sets.length === 0) return json(400, { error: "No fields to update" });
        params.push(id);
        await db.query(
          `UPDATE \`infrastructure_assets\` SET ${sets.join(", ")} WHERE id = ?`,
          params,
        );
        return json(200, { updated: id });
      }
      if (method === "DELETE") {
        await db.query("DELETE FROM `infrastructure_assets` WHERE id = ?", [id]);
        return json(200, { deleted: id });
      }
    }

    // 5. Enquiries CRUD + Filter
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

    if (pathname === "/api/enquiries" && method === "POST") {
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
  } catch (error) {
    console.error("[api]", error);
    return json(500, { error: "Database operation failed" });
  }
}
