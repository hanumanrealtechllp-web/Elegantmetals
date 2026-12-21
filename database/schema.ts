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

const timestamps: ColumnSchema[] = [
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
];

const sortOrder: ColumnSchema = {
  name: "sort_order",
  definition: "INT NOT NULL DEFAULT 0",
  typePrefix: "int",
};

/**
 * Declarative MySQL schema registry.
 * Add any new table or column here; missing tables and columns are created
 * automatically when the server connects to MySQL.
 */
export const SCHEMA_TABLES: TableSchema[] = [
  // Live website content. Admin changes reach these tables only after super admin approval.
  {
    name: "products",
    primaryKey: "slug",
    columns: [
      { name: "slug", definition: "VARCHAR(120) NOT NULL", typePrefix: "varchar(120)" },
      { name: "title", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "heading", definition: "VARCHAR(200) NOT NULL", typePrefix: "varchar(200)" },
      { name: "category", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "description", definition: "TEXT NOT NULL", typePrefix: "text" },
      { name: "detail_description", definition: "TEXT NULL", typePrefix: "text" },
      { name: "sizes_json", definition: "JSON NOT NULL", typePrefix: "json" },
      { name: "image", definition: "MEDIUMTEXT NOT NULL", typePrefix: "mediumtext" },
      { name: "alt", definition: "TEXT NOT NULL", typePrefix: "text" },
      sortOrder,
      ...timestamps,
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
      sortOrder,
      ...timestamps,
    ],
  },
  {
    name: "quality_items",
    primaryKey: "id",
    columns: [
      { name: "id", definition: "VARCHAR(64) NOT NULL", typePrefix: "varchar(64)" },
      { name: "title", definition: "VARCHAR(200) NOT NULL", typePrefix: "varchar(200)" },
      { name: "description", definition: "TEXT NOT NULL", typePrefix: "text" },
      { name: "image", definition: "MEDIUMTEXT NULL", typePrefix: "mediumtext" },
      {
        name: "status",
        definition: "VARCHAR(32) NOT NULL DEFAULT 'Active'",
        typePrefix: "varchar(32)",
      },
      sortOrder,
      ...timestamps,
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
      ...timestamps,
    ],
  },
  // Accounts. Passwords are stored only as scrypt hashes.
  {
    name: "super_admins",
    primaryKey: "email",
    columns: [
      { name: "email", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      { name: "password_hash", definition: "VARCHAR(255) NOT NULL", typePrefix: "varchar(255)" },
      { name: "last_login_at", definition: "TIMESTAMP NULL DEFAULT NULL", typePrefix: "timestamp" },
      ...timestamps,
    ],
  },
  {
    name: "admins",
    primaryKey: "email",
    columns: [
      { name: "email", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      { name: "name", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      { name: "password_hash", definition: "VARCHAR(255) NOT NULL", typePrefix: "varchar(255)" },
      // Comma-separated sections: products, infrastructure, quality, enquiries.
      { name: "permissions", definition: "VARCHAR(255) NOT NULL", typePrefix: "varchar(255)" },
      { name: "active", definition: "TINYINT(1) NOT NULL DEFAULT 1", typePrefix: "tinyint" },
      { name: "created_by", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      { name: "last_login_at", definition: "TIMESTAMP NULL DEFAULT NULL", typePrefix: "timestamp" },
      ...timestamps,
    ],
  },
  // Admin edits waiting for (or already given) a super admin decision.
  {
    name: "change_requests",
    primaryKey: "id",
    columns: [
      { name: "id", definition: "VARCHAR(64) NOT NULL", typePrefix: "varchar(64)" },
      { name: "entity", definition: "VARCHAR(32) NOT NULL", typePrefix: "varchar(32)" },
      { name: "action", definition: "VARCHAR(16) NOT NULL", typePrefix: "varchar(16)" },
      { name: "target_id", definition: "VARCHAR(160) NOT NULL", typePrefix: "varchar(160)" },
      // The complete record the admin wants live (for a delete: the record as it was).
      { name: "payload", definition: "MEDIUMTEXT NOT NULL", typePrefix: "mediumtext" },
      { name: "requested_by", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      {
        name: "status",
        definition: "VARCHAR(16) NOT NULL DEFAULT 'Pending'",
        typePrefix: "varchar(16)",
      },
      { name: "review_note", definition: "TEXT NULL", typePrefix: "text" },
      { name: "reviewed_by", definition: "VARCHAR(254) NULL", typePrefix: "varchar(254)" },
      { name: "reviewed_at", definition: "TIMESTAMP NULL DEFAULT NULL", typePrefix: "timestamp" },
      ...timestamps,
    ],
  },
  // Uploaded images, served from /api/media/<id>.
  {
    name: "media",
    primaryKey: "id",
    columns: [
      { name: "id", definition: "VARCHAR(64) NOT NULL", typePrefix: "varchar(64)" },
      { name: "mime", definition: "VARCHAR(64) NOT NULL", typePrefix: "varchar(64)" },
      { name: "data", definition: "MEDIUMBLOB NOT NULL", typePrefix: "mediumblob" },
      { name: "uploaded_by", definition: "VARCHAR(254) NOT NULL", typePrefix: "varchar(254)" },
      ...timestamps,
    ],
  },
];
