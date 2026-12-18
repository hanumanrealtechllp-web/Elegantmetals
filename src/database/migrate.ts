import type { Pool, RowDataPacket } from "mysql2/promise";
import { env } from "@/backend/config/env";
import { SCHEMA_TABLES, type TableSchema } from "./schema";

export function quoteId(identifier: string): string {
  if (!/^[a-zA-Z0-9_]+$/.test(identifier)) {
    throw new Error(`Invalid SQL identifier: ${identifier}`);
  }
  return `\`${identifier}\``;
}

export async function ensureTableSchema(conn: Pool, table: TableSchema): Promise<void> {
  const tableId = quoteId(table.name);
  const pkId = quoteId(table.primaryKey);
  const colDefs = table.columns.map((col) => `${quoteId(col.name)} ${col.definition}`);
  colDefs.push(`PRIMARY KEY (${pkId})`);

  await conn.query(
    `CREATE TABLE IF NOT EXISTS ${tableId} (${colDefs.join(", ")}) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  );

  const [existingRows] = await conn.query<RowDataPacket[]>(
    `SELECT COLUMN_NAME, COLUMN_TYPE
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
    [env.db.name, table.name],
  );

  const existingCols = new Map<string, string>();
  for (const row of existingRows) {
    existingCols.set(
      String(row["COLUMN_NAME"]).toLowerCase(),
      String(row["COLUMN_TYPE"]).toLowerCase(),
    );
  }

  for (const col of table.columns) {
    const existingType = existingCols.get(col.name.toLowerCase());
    if (!existingType) {
      await conn.query(`ALTER TABLE ${tableId} ADD COLUMN ${quoteId(col.name)} ${col.definition};`);
    } else if (
      col.typePrefix &&
      col.name !== table.primaryKey &&
      !existingType.startsWith(col.typePrefix.toLowerCase())
    ) {
      await conn.query(
        `ALTER TABLE ${tableId} MODIFY COLUMN ${quoteId(col.name)} ${col.definition};`,
      );
    }
  }
}

export async function migrate(conn: Pool): Promise<string[]> {
  for (const table of SCHEMA_TABLES) {
    await ensureTableSchema(conn, table);
  }
  return SCHEMA_TABLES.map((t) => t.name);
}
