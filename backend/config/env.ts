import { company } from "@/data/products";

// Vite does not copy .env into process.env for server code, so load it here.
try {
  process.loadEnvFile();
} catch {
  // No .env file: the host provides the variables.
}

const read = (key: string) => process.env[key] ?? "";

export const env = {
  db: {
    host: read("MYSQL_HOST") || "127.0.0.1",
    port: Number(read("MYSQL_PORT") || 3306),
    user: read("MYSQL_USER") || "root",
    password: read("MYSQL_PASSWORD"),
    name: read("MYSQL_DATABASE") || "elegant_steel_db",
  },
  adminEmail: (read("ADMIN_EMAIL") || company.email).toLowerCase(),
  adminPassword: read("ADMIN_PASSWORD"),
  seedDemoData: read("SEED_DEMO_DATA") === "true",
};
