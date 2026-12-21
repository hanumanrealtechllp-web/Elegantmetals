import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Clock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import type { InfrastructureRecord, ProductRecord, QualityRecord } from "@/data/content";
import { resolveImage } from "@/data/images";
import {
  api,
  ENTITY_LABELS,
  errorText,
  Field,
  ImageField,
  inputClass,
  Notice,
  type AnyRecord,
  type ChangeRequest,
  type Entity,
  type SubmitResult,
} from "./shared";

type Draft = Record<string, string>;

const EMPTY: Record<Entity, Draft> = {
  products: {
    title: "",
    category: "",
    description: "",
    detailDescription: "",
    sizes: "",
    image: "",
  },
  infrastructure: { label: "", category: "", src: "", alt: "", status: "Active" },
  quality: { title: "", description: "", image: "", status: "Active" },
};

const PUBLIC_PAGE = {
  products: "/products",
  infrastructure: "/infrastructure",
  quality: "/quality",
} as const;

const idOf = (entity: Entity, record: AnyRecord) =>
  entity === "products" ? (record as ProductRecord).slug : (record as { id: string }).id;

function toDraft(entity: Entity, record: AnyRecord): Draft {
  const draft: Draft = {};
  for (const key of Object.keys(EMPTY[entity])) {
    const value = (record as unknown as Record<string, unknown>)[key];
    draft[key] = Array.isArray(value) ? value.join(", ") : String(value ?? "");
  }
  return draft;
}

/** Card details for any of the three kinds of content. */
function describe(entity: Entity, record: AnyRecord) {
  if (entity === "products") {
    const p = record as ProductRecord;
    return {
      title: p.heading,
      meta: p.category,
      text: p.description,
      image: p.image,
      chips: p.sizes,
    };
  }
  if (entity === "infrastructure") {
    const t = record as InfrastructureRecord;
    return {
      title: t.label,
      meta: `${t.id} · ${t.category}`,
      text: t.alt,
      image: t.src,
      status: t.status,
    };
  }
  const q = record as QualityRecord;
  return { title: q.title, meta: q.id, text: q.description, image: q.image, status: q.status };
}

export function ContentManager({
  entity,
  isSuper,
  pending,
  onSubmitted,
}: {
  entity: Entity;
  isSuper: boolean;
  /** This account's pending requests, to mark items that are waiting for approval. */
  pending: ChangeRequest[];
  onSubmitted: () => void;
}) {
  const [items, setItems] = useState<AnyRecord[]>([]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error" | "info"; text: string } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const label = ENTITY_LABELS[entity];

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      setItems(await api<AnyRecord[]>(`/api/${entity}?${params.toString()}`));
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    }
  }, [entity, query]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setEditing(null);
    setNotice(null);
  }, [entity]);

  const report = (result: SubmitResult, verb: string) => {
    setNotice(
      "applied" in result
        ? { tone: "ok", text: `${label} ${verb}. The live website is updated.` }
        : {
            tone: "info",
            text: `Sent for approval (${result.requestId}). It goes live on the website once the super admin approves it.`,
          },
    );
    onSubmitted();
    void load();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const result = editing.id
        ? await api<SubmitResult>(`/api/${entity}/${encodeURIComponent(editing.id)}`, {
            method: "PATCH",
            body: editing.draft,
          })
        : await api<SubmitResult>(`/api/${entity}`, { method: "POST", body: editing.draft });
      setEditing(null);
      report(result, editing.id ? "saved" : "added");
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (record: AnyRecord) => {
    const { title } = describe(entity, record);
    const question = isSuper
      ? `Delete “${title}” from the live website?`
      : `Ask the super admin to delete “${title}”?`;
    if (!window.confirm(question)) return;
    try {
      report(
        await api<SubmitResult>(`/api/${entity}/${encodeURIComponent(idOf(entity, record))}`, {
          method: "DELETE",
        }),
        "deleted",
      );
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    }
  };

  const toggleStatus = async (record: AnyRecord) => {
    const current = (record as InfrastructureRecord | QualityRecord).status;
    try {
      report(
        await api<SubmitResult>(`/api/${entity}/${encodeURIComponent(idOf(entity, record))}`, {
          method: "PATCH",
          body: { status: current === "Active" ? "Draft" : "Active" },
        }),
        "saved",
      );
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    }
  };

  const pendingHere = pending.filter((c) => c.entity === entity && c.status === "Pending");
  const pendingFor = (id: string) => pendingHere.filter((c) => c.targetId === id);
  const set = (key: string) => (value: string) =>
    setEditing((prev) => (prev ? { ...prev, draft: { ...prev.draft, [key]: value } } : prev));
  const text = (key: string) => ({
    value: editing?.draft[key] ?? "",
    onChange: (e: { target: { value: string } }) => set(key)(e.target.value),
    className: inputClass,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/60">
          {isSuper
            ? "You are a super admin: your changes go live immediately."
            : "Your changes are sent to the super admin. They appear on the live website after approval."}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="rounded-xl border border-white/15 bg-white/[0.04] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
            />
          </div>
          <Button asChild variant="hero" size="sm">
            <Link to={PUBLIC_PAGE[entity]}>
              Live page <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => setEditing({ id: null, draft: { ...EMPTY[entity] } })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-red px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-ember"
          >
            <Plus className="size-3.5" /> Add {label.toLowerCase()}
          </button>
        </div>
      </div>

      {notice && (
        <Notice tone={notice.tone} onClose={() => setNotice(null)}>
          {notice.text}
        </Notice>
      )}

      {pendingHere.length > 0 && (
        <Notice tone="info">
          Waiting for approval:{" "}
          {pendingHere
            .map((c) => `${c.action === "create" ? "new" : c.action} “${c.name}”`)
            .join(" · ")}
        </Notice>
      )}

      {editing && (
        <form
          onSubmit={submit}
          className="grid gap-4 rounded-2xl border border-brand-red/40 bg-[#0d1020] p-4 sm:grid-cols-2 sm:p-5"
        >
          <h3 className="font-display text-base font-bold text-white sm:col-span-2">
            {editing.id ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`}
          </h3>
          {entity === "products" && (
            <>
              <Field label="Product name">
                <input
                  required
                  maxLength={160}
                  placeholder="e.g. Steel Ingots"
                  {...text("title")}
                />
              </Field>
              <Field label="Category">
                <input
                  maxLength={160}
                  placeholder="e.g. Cast steel section"
                  {...text("category")}
                />
              </Field>
              <Field label="Sizes" hint="Separate sizes with commas." wide>
                <input required placeholder="100 × 100 mm, 140 × 140 mm" {...text("sizes")} />
              </Field>
              <Field label="Short description" hint="Shown on product cards." wide>
                <textarea required rows={2} maxLength={2000} {...text("description")} />
              </Field>
              <Field label="Detail page text" hint="Shown on the product's own page." wide>
                <textarea rows={3} maxLength={4000} {...text("detailDescription")} />
              </Field>
              <ImageField value={editing.draft["image"] ?? ""} onChange={set("image")} />
            </>
          )}
          {entity === "infrastructure" && (
            <>
              <Field label="Label">
                <input
                  required
                  maxLength={200}
                  placeholder="e.g. Overhead crane bay"
                  {...text("label")}
                />
              </Field>
              <Field label="Category">
                <input maxLength={160} placeholder="e.g. Material handling" {...text("category")} />
              </Field>
              <ImageField label="Photo" value={editing.draft["src"] ?? ""} onChange={set("src")} />
              <Field label="Photo description" hint="Read aloud by screen readers." wide>
                <input maxLength={300} {...text("alt")} />
              </Field>
              <Field label="Status">
                <select {...text("status")} className={`${inputClass} bg-[#11142a]`}>
                  <option value="Active">Active (shown on website)</option>
                  <option value="Draft">Draft (hidden)</option>
                </select>
              </Field>
            </>
          )}
          {entity === "quality" && (
            <>
              <Field label="Title" wide>
                <input
                  required
                  maxLength={200}
                  placeholder="e.g. Dimension checks"
                  {...text("title")}
                />
              </Field>
              <Field label="Details" wide>
                <textarea required rows={4} maxLength={4000} {...text("description")} />
              </Field>
              <ImageField
                label="Image or certificate"
                optional
                value={editing.draft["image"] ?? ""}
                onChange={set("image")}
              />
              <Field label="Status">
                <select {...text("status")} className={`${inputClass} bg-[#11142a]`}>
                  <option value="Active">Active (shown on website)</option>
                  <option value="Draft">Draft (hidden)</option>
                </select>
              </Field>
            </>
          )}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" variant="corporate" size="sm" disabled={saving}>
              {saving ? "Saving…" : isSuper ? "Save and publish" : "Send for approval"}
            </Button>
            <Button type="button" variant="hero" size="sm" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-6 text-center text-xs text-white/55">
          Nothing here yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((record) => {
            const id = idOf(entity, record);
            const info = describe(entity, record);
            const waiting = pendingFor(id);
            return (
              <article
                key={id}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1020] shadow-lg"
              >
                {info.image ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={resolveImage(info.image)}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-ember">
                      {info.meta}
                    </span>
                    {"status" in info && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          info.status === "Active"
                            ? "bg-emerald-500/20 text-emerald-200"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {info.status}
                      </span>
                    )}
                    {waiting.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                        <Clock className="size-3" /> Change awaiting approval
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-white">{info.title}</h3>
                  <p className="mt-1 line-clamp-3 text-xs leading-5 text-white/60">{info.text}</p>
                  {"chips" in info && info.chips && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {info.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-lg border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setEditing({ id, draft: toDraft(entity, record) })}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] py-1.5 text-xs font-semibold text-white/85 hover:border-brand-ember/60 hover:text-white"
                    >
                      <Pencil className="size-3.5" /> Edit
                    </button>
                    {entity !== "products" && (
                      <button
                        type="button"
                        onClick={() => void toggleStatus(record)}
                        className="flex-1 rounded-lg border border-white/15 bg-white/[0.04] py-1.5 text-xs font-semibold text-white/80 hover:text-white"
                      >
                        {"status" in info && info.status === "Active" ? "Hide (draft)" : "Show"}
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete ${info.title}`}
                      onClick={() => void remove(record)}
                      className="grid size-8 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-white/60 hover:border-brand-red hover:bg-brand-red/20 hover:text-white"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
