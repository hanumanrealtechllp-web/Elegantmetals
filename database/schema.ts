export interface ColumnSchema {
  name: string;
  definition: string;
  nullable?: boolean;
  typePrefix?: string;
}

export interface TableSchema {
  name: string;
  primaryKey: string;
  columns: ColumnSchema[];
}

/**
 * Declarative MySQL schema registry.
 * Add any new table or column here; missing tables and columns are created
 * automatically when the server connects to MySQL.
 */
export const SCHEMA_TABLES: TableSchema[] = [
  {
    name: "products",
    primaryKey: "slug",
    columns: [
      { name: "slug", definition: "VARCHAR(120) NOT NULL", typePrefix: "varchar(120)" },
      { name: "title", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "heading", definition: "VARCHAR(200) NOT NULL", typePrefix: "varchar(200)" },
      { name: "category", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "description", definition: "TEXT NOT NULL", typePrefix: "text" },
      { name: "sizes_json", definition: "JSON NOT NULL", typePrefix: "json" },
      { name: "image", definition: "MEDIUMTEXT NOT NULL", typePrefix: "mediumtext" },
      { name: "alt", definition: "TEXT NOT NULL", typePrefix: "text" },
      {
        name: "created_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
      {
        name: "updated_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
    ],
  },
  {
    name: "infrastructure_assets",
    primaryKey: "id",
    columns: [
      { name: "id", definition: "VARCHAR(64) NOT NULL", typePrefix: "varchar(64)" },
      { name: "label", definition: "VARCHAR(200) NOT NULL", typePrefix: "varchar(200)" },
      { name: "category", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "src", definition: "MEDIUMTEXT NOT NULL", typePrefix: "mediumtext" },
      { name: "alt", definition: "TEXT NOT NULL", typePrefix: "text" },
      {
        name: "status",
        definition: "VARCHAR(32) NOT NULL DEFAULT 'Active'",
        typePrefix: "varchar(32)",
      },
      {
        name: "created_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
      {
        name: "updated_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
    ],
  },
  {
    name: "enquiries",
    primaryKey: "id",
    columns: [
      { name: "id", definition: "VARCHAR(64) NOT NULL", typePrefix: "varchar(64)" },
      { name: "name", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "company_name", definition: "VARCHAR(200) NOT NULL", typePrefix: "varchar(200)" },
      { name: "email", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      { name: "phone", definition: "VARCHAR(64) NOT NULL DEFAULT ''", typePrefix: "varchar(64)" },
      { name: "product", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "size", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "quantity", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "message", definition: "TEXT NOT NULL", typePrefix: "text" },
      {
        name: "status",
        definition: "VARCHAR(32) NOT NULL DEFAULT 'New'",
        typePrefix: "varchar(32)",
      },
      {
        name: "created_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
      {
        name: "updated_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
    ],
  },
  {
    name: "super_admins",
    primaryKey: "email",
    columns: [
      { name: "email", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      // scrypt hash with its salt; the password itself is never stored.
      { name: "password_hash", definition: "VARCHAR(255) NOT NULL", typePrefix: "varchar(255)" },
      { name: "last_login_at", definition: "TIMESTAMP NULL DEFAULT NULL", typePrefix: "timestamp" },
      {
        name: "created_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
      {
        name: "updated_at",
        definition: "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        typePrefix: "timestamp",
      },
    ],
  },
];
