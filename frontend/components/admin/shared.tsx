import { useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Clock, ImagePlus, Loader2, X, XCircle } from "lucide-react";
import type { InfrastructureRecord, ProductRecord, QualityRecord } from "@/data/content";
import { assetImageOptions, resolveImage } from "@/data/images";

// ---- Types shared with the API ----------------------------------------------------------

export const PERMISSIONS = ["products", "infrastructure", "quality", "enquiries"] as const;
export type Permission = (typeof PERMISSIONS)[number];
export type Entity = "products" | "infrastructure" | "quality";
export type AnyRecord = ProductRecord | InfrastructureRecord | QualityRecord;

export const PERMISSION_LABELS: Record<Permission, string> = {
  products: "Products",
  infrastructure: "Infrastructure",
  quality: "Quality",
  enquiries: "Enquiries",
};

export interface AccountView {
  role: "super" | "admin";
  email: string;
  name: string;
  permissions: Permission[];
  active: boolean;
  lastLoginAt: string | null;
}

export interface ChangeRequest {
  id: string;
  entity: Entity;
  action: "create" | "update" | "delete";
  targetId: string;
  name: string;
  payload: AnyRecord;
  requestedBy: string;
  status: "Pending" | "Approved" | "Rejected";
  reviewNote: string;
  reviewedBy: string;
  reviewedAt: string;
  createdAt: string;
  current?: AnyRecord | null;
}

export type SubmitResult =
  { applied: true; record: AnyRecord } | { pending: true; requestId: string; record: AnyRecord };

/** Calls the API and throws the server's error message on failure. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}) {
  const res = await fetch(path, {
    method: init.method ?? "GET",
    ...(init.body !== undefined
      ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(init.body) }
      : {}),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

// ---- Form pieces -------------------------------------------------------------------------

export const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-brand-ember focus:outline-none focus:ring-2 focus:ring-brand-ember/20";

export function Field({
  label,
  hint,
  children,
  wide = false,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-white/45">{hint}</span>}
    </label>
  );
}

export function Notice({
  tone,
  children,
  onClose,
}: {
  tone: "ok" | "error" | "info";
  children: ReactNode;
  onClose?: () => void;
}) {
  const styles = {
    ok: "border-emerald-400/40 bg-emerald-500/15 text-emerald-100",
    error: "border-brand-red/40 bg-brand-red/15 text-red-100",
    info: "border-amber-400/40 bg-amber-500/10 text-amber-100",
  }[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs leading-5 ${styles}`}
    >
      <div>{children}</div>
      {onClose && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onClose}
          className="opacity-70 hover:opacity-100"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** Upload a photo (saved in MySQL), pick a built-in photo, or paste an https:// address. */
export function ImageField({
  value,
  onChange,
  label = "Image",
  optional = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  optional?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      const data = (await res.json().catch(() => ({}))) as { src?: string; error?: string };
      if (!res.ok || !data.src) throw new Error(data.error ?? "Upload failed.");
      onChange(data.src);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const isUrl = /^https?:\/\//.test(value);
  const preview = resolveImage(value);

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65">
        {label}
        {optional && <span className="ml-1 font-medium normal-case text-white/40">(optional)</span>}
      </span>
      <div className="flex flex-wrap items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/15 bg-black/30">
          {preview ? (
            <img src={preview} alt="Selected" className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-5 text-white/30" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white hover:border-brand-ember/60"
            >
              {uploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ImagePlus className="size-3.5 text-brand-ember" />
              )}
              {uploading ? "Uploading…" : "Upload image"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file);
              }}
            />
            <select
              value={value.startsWith("asset:") ? value : ""}
              onChange={(e) => e.target.value && onChange(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#11142a] px-2 py-1.5 text-xs text-white"
            >
              <option value="">Built-in photo…</option>
              {assetImageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-white/65 hover:text-white"
              >
                Remove
              </button>
            )}
          </div>
          <input
            type="url"
            value={isUrl ? value : ""}
            onChange={(e) => onChange(e.target.value.trim())}
            placeholder="…or paste an https:// image address"
            className={`${inputClass} py-1.5 text-xs`}
          />
          <p className="text-[11px] text-white/40">JPG, PNG, WebP, GIF or AVIF, up to 5 MB.</p>
          {error && <p className="text-[11px] font-semibold text-red-300">{error}</p>}
        </div>
      </div>
    </div>
  );
}

// ---- Showing a change --------------------------------------------------------------------

const FIELD_LABELS: Record<Entity, [string, string][]> = {
  products: [
    ["title", "Name"],
    ["heading", "Heading"],
    ["category", "Category"],
    ["description", "Short description"],
    ["detailDescription", "Detail page text"],
    ["sizes", "Sizes"],
    ["image", "Image"],
  ],
  infrastructure: [
    ["label", "Label"],
    ["category", "Category"],
    ["src", "Photo"],
    ["alt", "Photo description"],
    ["status", "Status"],
  ],
  quality: [
    ["title", "Title"],
    ["description", "Details"],
    ["image", "Image"],
    ["status", "Status"],
  ],
};

const IMAGE_FIELDS = new Set(["image", "src"]);

function fieldValue(record: AnyRecord | null | undefined, key: string): string {
  const value = (record as unknown as Record<string, unknown> | null | undefined)?.[key];
  if (Array.isArray(value)) return value.join(", ");
  return value === undefined || value === null ? "" : String(value);
}

function Value({ field, value }: { field: string; value: string }) {
  if (!value) return <span className="text-white/35">—</span>;
  if (IMAGE_FIELDS.has(field)) {
    return (
      <img
        src={resolveImage(value)}
        alt=""
        className="h-16 w-24 rounded-md border border-white/15 object-cover"
      />
    );
  }
  return <span className="whitespace-pre-line break-words">{value}</span>;
}

export const ENTITY_LABELS: Record<Entity, string> = {
  products: "Product",
  infrastructure: "Infrastructure photo",
  quality: "Quality point",
};

const ACTION_LABELS = { create: "New", update: "Edit", delete: "Delete" } as const;

export function StatusBadge({ status }: { status: ChangeRequest["status"] }) {
  const styles = {
    Pending: "bg-amber-500/20 text-amber-200",
    Approved: "bg-emerald-500/20 text-emerald-200",
    Rejected: "bg-brand-red/25 text-red-200",
  }[status];
  const Icon = status === "Pending" ? Clock : status === "Approved" ? CheckCircle2 : XCircle;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${styles}`}
    >
      <Icon className="size-3" /> {status === "Pending" ? "Awaiting approval" : status}
    </span>
  );
}

/** Header line plus a table of what changes: live value next to the proposed value. */
export function ChangeDetails({ change }: { change: ChangeRequest }) {
  const fields = FIELD_LABELS[change.entity];
  const before = change.action === "create" ? null : (change.current ?? null);
  const after = change.action === "delete" ? null : change.payload;
  const rows = fields.filter(([key]) =>
    change.action === "update" && change.status === "Pending" && before
      ? fieldValue(before, key) !== fieldValue(after, key)
      : true,
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            change.action === "delete"
              ? "bg-brand-red/25 text-red-200"
              : change.action === "create"
                ? "bg-emerald-500/20 text-emerald-200"
                : "bg-sky-500/20 text-sky-200"
          }`}
        >
          {ACTION_LABELS[change.action]} {ENTITY_LABELS[change.entity].toLowerCase()}
        </span>
        <span className="font-display text-sm font-bold text-white">{change.name}</span>
        <StatusBadge status={change.status} />
      </div>
      <p className="mt-1 text-[11px] text-white/50">
        {change.id} · requested by {change.requestedBy} · {change.createdAt}
        {change.reviewedBy && ` · reviewed by ${change.reviewedBy} ${change.reviewedAt}`}
      </p>
      {change.reviewNote && (
        <p className="mt-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/75">
          Note: {change.reviewNote}
        </p>
      )}
      {change.action === "delete" ? (
        <p className="mt-3 text-xs text-red-200">Removes “{change.name}” from the live website.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-white/45">
              <tr>
                <th className="w-36 py-1.5 pr-3 font-bold">Field</th>
                {change.action === "update" && <th className="py-1.5 pr-3 font-bold">Live now</th>}
                <th className="py-1.5 font-bold">
                  {change.action === "update" ? "Proposed" : "Value"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 align-top text-white/85">
              {rows.map(([key, label]) => (
                <tr key={key}>
                  <td className="py-2 pr-3 font-semibold text-white/60">{label}</td>
                  {change.action === "update" && (
                    <td className="py-2 pr-3 text-white/55">
                      <Value field={key} value={fieldValue(before, key)} />
                    </td>
                  )}
                  <td className="py-2">
                    <Value field={key} value={fieldValue(after, key)} />
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-2 text-white/50">
                    No differences from the live version.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
