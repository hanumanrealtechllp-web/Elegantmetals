import mysql, { type Pool } from "mysql2/promise";
import { env } from "@/backend/config/env";
import { migrate, quoteId } from "./migrate";
import { seedDefaultData } from "./seed";

let pool: Pool | null = null;
let ready: Promise<Pool> | null = null;

async function connect(): Promise<Pool> {
  const { name, ...server } = env.db;

  // Shared hosts often forbid CREATE DATABASE; an existing database still works.
  let createError: unknown;
  try {
    const bootstrap = await mysql.createConnection(server);
    try {
      await bootstrap.query(
        `CREATE DATABASE IF NOT EXISTS ${quoteId(name)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
      );
    } finally {
      await bootstrap.end();
    }
  } catch (error) {
    createError = error;
  }
  if (createError) console.warn("[database] CREATE DATABASE skipped:", createError);

  pool ??= mysql.createPool({
    ...server,
    database: name,
    waitForConnections: true,
    connectionLimit: 10,
  });
  await migrate(pool);
  await seedDefaultData(pool);
  return pool;
}

/** Connects once, then creates any missing database, tables and columns. Retries after a failure. */
export function getDb(): Promise<Pool> {
  ready ??= connect().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}
