import type { Pool, RowDataPacket } from "mysql2/promise";
import { env } from "@backend/config/env";
import { imageSet, products as defaultProducts } from "@/data/products";
import { ensureSuperAdmin } from "@backend/api/super";

export async function seedDefaultData(conn: Pool): Promise<void> {
  await ensureSuperAdmin(conn, env.superAdminEmail, env.superAdminPassword);

  const [prodCountRows] = await conn.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM `products`",
  );
  if (Number(prodCountRows[0]?.["cnt"] ?? 0) === 0) {
    for (const item of defaultProducts) {
      await conn.query(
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
  }

  const [infraCountRows] = await conn.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM `infrastructure_assets`",
  );
  if (Number(infraCountRows[0]?.["cnt"] ?? 0) === 0) {
    const defaultInfra = [
      {
        id: "INF-01",
        label: "Steel billets",
        category: "Square-section storage",
        src: defaultProducts[0]!.image,
        alt: defaultProducts[0]!.alt,
        status: "Active",
      },
      {
        id: "INF-02",
        label: "Steel blooms",
        category: "Heavy section yard",
        src: defaultProducts[1]!.image,
        alt: defaultProducts[1]!.alt,
        status: "Active",
      },
      {
        id: "INF-03",
        label: "Steel round bars",
        category: "Diameter-sorted bay",
        src: defaultProducts[2]!.image,
        alt: defaultProducts[2]!.alt,
        status: "Active",
      },
      {
        id: "INF-04",
        label: "Bundled round bars",
        category: "Dispatch staging",
        src: imageSet.bundledBars.src,
        alt: imageSet.bundledBars.alt,
        status: "Active",
      },
    ];
    for (const tile of defaultInfra) {
      await conn.query(
        `INSERT INTO \`infrastructure_assets\` (id, label, category, src, alt, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [tile.id, tile.label, tile.category, tile.src, tile.alt, tile.status],
      );
    }
  } else {
    await conn.query(
      `UPDATE \`infrastructure_assets\` SET src = ? WHERE id = 'INF-04' AND src = '/assets/steel-billets-stockyard.jpg'`,
      [imageSet.bundledBars.src],
    );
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
