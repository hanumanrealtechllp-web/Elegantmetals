import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type {
  InfrastructureRecord,
  ProductRecord,
  PublishStatus,
  QualityRecord,
  SiteContent,
} from "@/data/content";
import type { Account } from "./accounts";

export const ENTITIES = ["products", "infrastructure", "quality"] as const;
export type Entity = (typeof ENTITIES)[number];
export type ChangeAction = "create" | "update" | "delete";
export type AnyRecord = ProductRecord | InfrastructureRecord | QualityRecord;

export class ContentError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

// ---- Validation ------------------------------------------------------------------------

type Input = Record<string, unknown>;

const text = (value: unknown, max: number) =>
  String(value ?? "")
    .trim()
    .slice(0, max);
const publishStatus = (value: unknown): PublishStatus => (value === "Draft" ? "Draft" : "Active");
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 120);

/** Keeps an id handed back from a saved request (approving a new item); otherwise a new one. */
function idFor(prefix: "INF" | "QLT", given: unknown): string {
  if (typeof given === "string" && new RegExp(`^${prefix}-[A-Z0-9]{2,12}$`).test(given)) {
    return given;
  }
  return `${prefix}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

/** Images may be a built-in photo, an upload, a web address, or (older rows) a data URL. */
function image(value: unknown, required: string | null): string {
  const src = String(value ?? "").trim();
  if (!src) {
    if (required) throw new ContentError(required);
    return "";
  }
  if (
    /^asset:[a-z-]+$/.test(src) ||
    /^\/api\/media\/[A-Za-z0-9-]+$/.test(src) ||
    /^https?:\/\/[^\s"'<>]+$/.test(src) ||
    /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(src)
  ) {
    return src;
  }
  throw new ContentError("Upload an image or paste an https:// image address.");
}

function sizes(value: unknown): string[] {
  const list: unknown[] = Array.isArray(value) ? value : String(value ?? "").split(",");
  const clean = [...new Set(list.map((s) => text(s, 80)).filter(Boolean))].slice(0, 40);
  if (!clean.length) throw new ContentError("Add at least one size.");
  return clean;
}

/** Builds the complete, checked record from the form input merged over the current record. */
export function buildRecord(entity: Entity, input: Input, current?: AnyRecord | null): AnyRecord {
  const merged: Input = { ...(current ?? {}), ...input };
  if (entity === "products") {
    const title = text(merged["title"], 160);
    if (!title) throw new ContentError("Enter the product name.");
    const heading = text(merged["heading"], 200) || title;
    const description = text(merged["description"], 2000);
    if (!description) throw new ContentError("Enter a short description.");
    const slug =
      (current as ProductRecord | null | undefined)?.slug ??
      slugify(text(merged["slug"], 160) || title);
    if (!slug) throw new ContentError("Enter a product name with letters or numbers.");
    return {
      slug,
      title,
      heading,
      category: text(merged["category"], 160) || "Steel section",
      description,
      detailDescription: text(merged["detailDescription"], 4000) || description,
      sizes: sizes(merged["sizes"]),
      image: image(merged["image"], "Add a product image."),
      alt: text(merged["alt"], 300) || heading,
    } satisfies ProductRecord;
  }
  if (entity === "infrastructure") {
    const label = text(merged["label"], 200);
    if (!label) throw new ContentError("Enter a label for the photo.");
    return {
      id: (current as InfrastructureRecord | null | undefined)?.id ?? idFor("INF", merged["id"]),
      label,
      category: text(merged["category"], 160) || "Stockyard",
      src: image(merged["src"], "Add a photo."),
      alt: text(merged["alt"], 300) || label,
      status: publishStatus(merged["status"]),
    } satisfies InfrastructureRecord;
  }
  const title = text(merged["title"], 200);
  if (!title) throw new ContentError("Enter a title.");
  const description = text(merged["description"], 4000);
  if (!description) throw new ContentError("Enter the details.");
  return {
    id: (current as QualityRecord | null | undefined)?.id ?? idFor("QLT", merged["id"]),
    title,
    description,
    image: image(merged["image"], null),
    status: publishStatus(merged["status"]),
  } satisfies QualityRecord;
}

export const recordId = (entity: Entity, record: AnyRecord) =>
  entity === "products" ? (record as ProductRecord).slug : (record as { id: string }).id;

export const recordName = (entity: Entity, record: AnyRecord) =>
  entity === "infrastructure"
    ? (record as InfrastructureRecord).label
    : (record as ProductRecord | QualityRecord).title;

// ---- Live tables -----------------------------------------------------------------------

function parseSizes(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  try {
    const parsed: unknown = JSON.parse(String(raw ?? "[]"));
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

const rowToProduct = (r: RowDataPacket): ProductRecord => ({
  slug: String(r["slug"]),
  title: String(r["title"]),
  heading: String(r["heading"]),
  category: String(r["category"]),
  description: String(r["description"]),
  detailDescription: String(r["detail_description"] ?? "") || String(r["description"]),
  sizes: parseSizes(r["sizes_json"]),
  image: String(r["image"]),
  alt: String(r["alt"]),
});
const rowToInfra = (r: RowDataPacket): InfrastructureRecord => ({
  id: String(r["id"]),
  label: String(r["label"]),
  category: String(r["category"]),
  src: String(r["src"]),
  alt: String(r["alt"]),
  status: publishStatus(r["status"]),
});
const rowToQuality = (r: RowDataPacket): QualityRecord => ({
  id: String(r["id"]),
  title: String(r["title"]),
  description: String(r["description"]),
  image: String(r["image"] ?? ""),
  status: publishStatus(r["status"]),
});

const TABLES = {
  products: { table: "`products`", key: "slug", toRecord: rowToProduct },
  infrastructure: { table: "`infrastructure_assets`", key: "id", toRecord: rowToInfra },
  quality: { table: "`quality_items`", key: "id", toRecord: rowToQuality },
} as const;

const SEARCH_COLUMNS: Record<Entity, string[]> = {
  products: ["title", "heading", "category", "description"],
  infrastructure: ["id", "label", "category"],
  quality: ["id", "title", "description"],
};

export async function listLive(
  db: Pool,
  entity: Entity,
  options: { q?: string; status?: string; activeOnly?: boolean } = {},
): Promise<AnyRecord[]> {
  const { table, toRecord } = TABLES[entity];
  const where: string[] = [];
  const params: unknown[] = [];
  const wantStatus = options.activeOnly ? "Active" : options.status;
  if (entity !== "products" && wantStatus && wantStatus !== "All") {
    where.push("status = ?");
    params.push(wantStatus);
  }
  const q = options.q?.trim();
  if (q) {
    const columns = SEARCH_COLUMNS[entity];
    where.push(`(${columns.map((c) => `${c} LIKE ?`).join(" OR ")})`);
    params.push(...columns.map(() => `%${q}%`));
  }
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT * FROM ${table} ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY sort_order ASC, created_at ASC`,
    params,
  );
  return rows.map((row) => toRecord(row));
}

export async function getLive(db: Pool, entity: Entity, id: string): Promise<AnyRecord | null> {
  const { table, key, toRecord } = TABLES[entity];
  const [rows] = await db.query<RowDataPacket[]>(`SELECT * FROM ${table} WHERE ${key} = ?`, [id]);
  return rows[0] ? toRecord(rows[0]) : null;
}

async function nextSortOrder(db: Pool, entity: Entity): Promise<number> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM ${TABLES[entity].table}`,
  );
  return Number(rows[0]?.["next"] ?? 1);
}

/** Writes one record to the live website tables. */
export async function writeLive(
  db: Pool,
  entity: Entity,
  action: ChangeAction,
  record: AnyRecord,
): Promise<void> {
  const { table, key } = TABLES[entity];
  if (action === "delete") {
    await db.query(`DELETE FROM ${table} WHERE ${key} = ?`, [recordId(entity, record)]);
    return;
  }
  const sort = await nextSortOrder(db, entity);
  if (entity === "products") {
    const p = record as ProductRecord;
    await db.query(
      `INSERT INTO \`products\`
         (slug, title, heading, category, description, detail_description, sizes_json, image, alt, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), heading = VALUES(heading),
         category = VALUES(category), description = VALUES(description),
         detail_description = VALUES(detail_description), sizes_json = VALUES(sizes_json),
         image = VALUES(image), alt = VALUES(alt)`,
      [
        p.slug,
        p.title,
        p.heading,
        p.category,
        p.description,
        p.detailDescription,
        JSON.stringify(p.sizes),
        p.image,
        p.alt,
        sort,
      ],
    );
  } else if (entity === "infrastructure") {
    const t = record as InfrastructureRecord;
    await db.query(
      `INSERT INTO \`infrastructure_assets\` (id, label, category, src, alt, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE label = VALUES(label), category = VALUES(category),
         src = VALUES(src), alt = VALUES(alt), status = VALUES(status)`,
      [t.id, t.label, t.category, t.src, t.alt, t.status, sort],
    );
  } else {
    const q = record as QualityRecord;
    await db.query(
      `INSERT INTO \`quality_items\` (id, title, description, image, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description),
         image = VALUES(image), status = VALUES(status)`,
      [q.id, q.title, q.description, q.image, q.status, sort],
    );
  }
}

/** Everything the public pages show; drafts are left out. */
export async function loadSiteContent(db: Pool): Promise<SiteContent> {
  return {
    products: (await listLive(db, "products")) as ProductRecord[],
    gallery: (await listLive(db, "infrastructure", { activeOnly: true })) as InfrastructureRecord[],
    quality: (await listLive(db, "quality", { activeOnly: true })) as QualityRecord[],
  };
}

// ---- Changes and approval --------------------------------------------------------------

export type ChangeStatus = "Pending" | "Approved" | "Rejected";

export interface ChangeRequest {
  id: string;
  entity: Entity;
  action: ChangeAction;
  targetId: string;
  name: string;
  payload: AnyRecord;
  requestedBy: string;
  status: ChangeStatus;
  reviewNote: string;
  reviewedBy: string;
  reviewedAt: string;
  createdAt: string;
  /** For pending requests: the record live on the website now, to compare against. */
  current?: AnyRecord | null;
}

export type SubmitResult =
  { applied: true; record: AnyRecord } | { pending: true; requestId: string; record: AnyRecord };

/**
 * A super admin's change goes live at once. An admin's change is saved as a request and goes
 * live only when a super admin approves it.
 */
export async function submitChange(
  db: Pool,
  account: Account,
  entity: Entity,
  action: ChangeAction,
  targetId: string | null,
  input: Input,
): Promise<SubmitResult> {
  const current = targetId ? await getLive(db, entity, targetId) : null;
  if (targetId && !current) throw new ContentError("This item no longer exists.", 404);

  let record: AnyRecord;
  if (action === "delete") {
    record = current!;
  } else {
    // Admins choose content, not ids: a new item always gets a fresh id.
    const { id: _id, ...fields } = input;
    record = buildRecord(entity, fields, action === "update" ? current : null);
    if (action === "create" && (await getLive(db, entity, recordId(entity, record)))) {
      throw new ContentError("An item with this name already exists. Choose another name.", 409);
    }
  }

  if (account.role === "super") {
    await writeLive(db, entity, action, record);
    return { applied: true, record };
  }

  const requestId = `CHG-${randomUUID().slice(0, 8).toUpperCase()}`;
  await db.query(
    `INSERT INTO \`change_requests\` (id, entity, action, target_id, payload, requested_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [requestId, entity, action, recordId(entity, record), JSON.stringify(record), account.email],
  );
  return { pending: true, requestId, record };
}

const FORMAT = "'%Y-%m-%d %H:%i'";

export async function listChanges(
  db: Pool,
  options: { status?: string; requestedBy?: string; id?: string } = {},
): Promise<ChangeRequest[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (options.id) {
    where.push("id = ?");
    params.push(options.id);
  }
  if (options.status && options.status !== "All") {
    where.push("status = ?");
    params.push(options.status);
  }
  if (options.requestedBy) {
    where.push("requested_by = ?");
    params.push(options.requestedBy);
  }
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT id, entity, action, target_id, payload, requested_by, status, review_note, reviewed_by,
            DATE_FORMAT(reviewed_at, ${FORMAT}) AS reviewed, DATE_FORMAT(created_at, ${FORMAT}) AS created
     FROM \`change_requests\` ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY created_at DESC, id DESC LIMIT 300`,
    params,
  );
  const changes: ChangeRequest[] = [];
  for (const r of rows) {
    const entity = String(r["entity"]) as Entity;
    const payload = JSON.parse(String(r["payload"])) as AnyRecord;
    const change: ChangeRequest = {
      id: String(r["id"]),
      entity,
      action: String(r["action"]) as ChangeAction,
      targetId: String(r["target_id"]),
      name: recordName(entity, payload),
      payload,
      requestedBy: String(r["requested_by"]),
      status: String(r["status"]) as ChangeStatus,
      reviewNote: String(r["review_note"] ?? ""),
      reviewedBy: String(r["reviewed_by"] ?? ""),
      reviewedAt: String(r["reviewed"] ?? ""),
      createdAt: String(r["created"] ?? ""),
    };
    if (change.status === "Pending") change.current = await getLive(db, entity, change.targetId);
    changes.push(change);
  }
  return changes;
}

async function getPendingChange(db: Pool, id: string): Promise<ChangeRequest> {
  const [change] = await listChanges(db, { status: "Pending", id });
  if (!change) throw new ContentError("This request was already reviewed or withdrawn.", 404);
  return change;
}

/** Approve puts the change on the live website; reject leaves the website as it is. */
export async function reviewChange(
  db: Pool,
  reviewer: Account,
  id: string,
  approve: boolean,
  note: string,
): Promise<ChangeRequest> {
  const change = await getPendingChange(db, id);
  if (approve) {
    if (change.action !== "create" && !change.current) {
      throw new ContentError("The item was deleted since this request was made. Reject it.", 409);
    }
    if (change.action === "create" && change.current) {
      throw new ContentError("An item with this name is already live. Reject this request.", 409);
    }
    // Check the record again before it goes live.
    const record =
      change.action === "delete"
        ? change.payload
        : buildRecord(change.entity, change.payload as unknown as Input, change.current);
    await writeLive(db, change.entity, change.action, record);
  }
  await db.query(
    `UPDATE \`change_requests\`
     SET status = ?, review_note = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
     WHERE id = ? AND status = 'Pending'`,
    [approve ? "Approved" : "Rejected", note.trim().slice(0, 1000), reviewer.email, id],
  );
  return { ...change, status: approve ? "Approved" : "Rejected" };
}

/** The admin who asked (or a super admin) can take back a request that is still pending. */
export async function withdrawChange(db: Pool, account: Account, id: string): Promise<void> {
  const change = await getPendingChange(db, id);
  if (account.role !== "super" && change.requestedBy !== account.email) {
    throw new ContentError("You can only withdraw your own requests.", 403);
  }
  await db.query("DELETE FROM `change_requests` WHERE id = ? AND status = 'Pending'", [id]);
}
