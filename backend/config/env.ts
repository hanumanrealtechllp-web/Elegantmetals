import { company } from "@/data/products";

// Vite does not copy .env into process.env for server code, so load it here.
try {
  process.loadEnvFile();
} catch {
  // No .env file: the host provides the variables.
}

const read = (key: string) => process.env[key] ?? "";

// Hostinger adds one DATABASE_URL (mysql://user:password@host:port/name). MYSQL_* values win over it.
const url = read("DATABASE_URL") ? new URL(read("DATABASE_URL")) : null;
const fromUrl = {
  host: url?.hostname === "localhost" ? "127.0.0.1" : (url?.hostname ?? ""),
  port: url?.port ?? "",
  user: decodeURIComponent(url?.username ?? ""),
  password: decodeURIComponent(url?.password ?? ""),
  name: decodeURIComponent(url?.pathname.slice(1) ?? ""),
};

export const env = {
  db: {
    host: read("MYSQL_HOST") || fromUrl.host || "127.0.0.1",
    port: Number(read("MYSQL_PORT") || fromUrl.port || 3306),
    user: read("MYSQL_USER") || fromUrl.user || "root",
    password: read("MYSQL_PASSWORD") || fromUrl.password,
    name: read("MYSQL_DATABASE") || fromUrl.name || "elegant_steel_db",
  },
  adminEmail: (read("ADMIN_EMAIL") || company.email).toLowerCase(),
  adminPassword: read("ADMIN_PASSWORD"),
  // Saved, hashed, to the super_admins table on startup if that email is not there yet.
  superAdminEmail: read("SUPER_ADMIN_EMAIL").trim().toLowerCase(),
  superAdminPassword: read("SUPER_ADMIN_PASSWORD"),
  seedDemoData: read("SEED_DEMO_DATA") === "true",
};
