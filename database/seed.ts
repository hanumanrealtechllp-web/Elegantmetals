import type { Pool, RowDataPacket } from "mysql2/promise";
import { env } from "@backend/config/env";
import { ensureSuperAdmin } from "@backend/api/accounts";
import { writeLive, type AnyRecord, type Entity } from "@backend/api/content";
import { defaultInfrastructure, defaultProducts, defaultQuality } from "@/data/content";
import { assetImages } from "@/data/images";

const count = async (conn: Pool, table: string) => {
  const [rows] = await conn.query<RowDataPacket[]>(`SELECT COUNT(*) AS cnt FROM \`${table}\``);
  return Number(rows[0]?.["cnt"] ?? 0);
};

/** Rows saved before "asset:" keys held a build-specific URL such as /assets/steel-blooms-x1y2.jpg. */
async function convertBundledImageUrls(conn: Pool): Promise<void> {
  const stems: Record<keyof typeof assetImages, string> = {
    billets: "steel-billets-stockyard",
    blooms: "steel-blooms",
    "round-bars": "steel-round-bars",
    "bundled-bars": "bundled-round-bars",
  };
  for (const [key, stem] of Object.entries(stems)) {
    const like = `%/${stem}%`;
    await conn.query(
      "UPDATE `products` SET image = ? WHERE image LIKE ? AND image NOT LIKE 'data:%' AND image NOT LIKE 'http%'",
      [`asset:${key}`, like],
    );
    await conn.query(
      "UPDATE `infrastructure_assets` SET src = ? WHERE src LIKE ? AND src NOT LIKE 'data:%' AND src NOT LIKE 'http%'",
      [`asset:${key}`, like],
    );
  }
  // Older rows have no detail text; fall back to the built-in text for the built-in products.
  for (const product of defaultProducts) {
    await conn.query(
      "UPDATE `products` SET detail_description = ? WHERE slug = ? AND detail_description IS NULL",
      [product.detailDescription, product.slug],
    );
  }
}

export async function seedDefaultData(conn: Pool): Promise<void> {
  await ensureSuperAdmin(conn, env.superAdminEmail, env.superAdminPassword);
  await convertBundledImageUrls(conn);

  const defaults: [Entity, string, AnyRecord[]][] = [
    ["products", "products", defaultProducts],
    ["infrastructure", "infrastructure_assets", defaultInfrastructure],
    ["quality", "quality_items", defaultQuality],
  ];
  for (const [entity, table, records] of defaults) {
    if ((await count(conn, table)) > 0) continue;
    for (const record of records) {
      await writeLive(conn, entity, "create", record);
    }
  }

  const [enqCountRows] = await conn.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM `enquiries`",
  );
  if (env.seedDemoData && Number(enqCountRows[0]?.["cnt"] ?? 0) === 0) {
    const defaultEnquiries = [
      {
        id: "ENQ-1042",
        name: "Rajeshwari Prasad",
        company_name: "Coastal Infra & Rolling Mills Pvt Ltd",
        email: "procurement@coastalinfra.in",
        phone: "+91 98480 31420",
        product: "Billets",
        size: "125 × 125 mm",
        quantity: "45 MT",
        message:
          "Looking for regular monthly supply of 125 × 125 mm square-section billets for re-rolling operations in Visakhapatnam.",
        status: "New",
      },
      {
        id: "ENQ-1041",
        name: "Srinivas Rao",
        company_name: "Vamsi Heavy Engineering Works",
        email: "srinivas@vamsieng.com",
        phone: "+91 94401 78210",
        product: "Round Bars",
        size: "110 mm – 180 mm",
        quantity: "18 MT",
        message:
          "Please share current availability and dispatch timeline for round bars between 110 mm and 180 mm diameter.",
        status: "In Review",
      },
      {
        id: "ENQ-1040",
        name: "Karthikeya Varma",
        company_name: "Deccan Forgings & Alloys",
        email: "buying@deccanforgings.co.in",
        phone: "+91 99892 44105",
        product: "Blooms",
        size: "250 × 320 mm",
        quantity: "30 MT",
        message:
          "Require 250 × 320 mm rectangular blooms for forging line. Kindly confirm stockyard pickup schedule.",
        status: "Quoted",
      },
    ];
    for (const enq of defaultEnquiries) {
      await conn.query(
        `INSERT INTO \`enquiries\` (id, name, company_name, email, phone, product, size, quantity, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          enq.id,
          enq.name,
          enq.company_name,
          enq.email,
          enq.phone,
          enq.product,
          enq.size,
          enq.quantity,
          enq.message,
          enq.status,
        ],
      );
    }
  }
}
