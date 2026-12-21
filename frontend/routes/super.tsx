import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  Mail,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { PasswordForm } from "@/components/admin/PasswordForm";
import {
  api,
  ChangeDetails,
  errorText,
  Field,
  inputClass,
  Notice,
  PERMISSION_LABELS,
  PERMISSIONS,
  type AccountView,
  type ChangeRequest,
  type Permission,
} from "@/components/admin/shared";
import { company } from "@/data/products";
import { pageHead } from "@/data/seo";

export const Route = createFileRoute("/super")({
  component: SuperAdminPage,
  head: () => {
    const head = pageHead(
      "Super Admin | Elegant Metals & Minerals Pvt Ltd",
      "Super administrator access for Elegant Metals & Minerals Pvt Ltd.",
      "/super",
    );
    return { ...head, meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
});

function SuperAdminPage() {
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<AccountView | null>(null);

  useEffect(() => {
    api<{ authenticated: boolean; account?: AccountView }>("/api/super/session")
      .then((data) => setAccount(data.authenticated ? (data.account ?? null) : null))
      .catch(() => setAccount(null))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <div className="min-h-svh bg-ink" />;
  if (!account) return <SuperLogin onSignedIn={setAccount} />;
  return <SuperDashboard account={account} onSignedOut={() => setAccount(null)} />;
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b0d18]/95 p-5 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.85)] sm:p-6 ${className}`}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent" />
      {children}
    </div>
  );
}

function SuperLogin({ onSignedIn }: { onSignedIn: (account: AccountView) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await api<{ account: AccountView }>("/api/super/login", {
        method: "POST",
        body: { email, password },
      });
      onSignedIn(data.account);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grain relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-ink-gradient px-4 py-10 text-white">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" />
      <div className="pointer-events-none absolute -left-32 top-10 -z-10 size-96 rounded-full bg-brand-purple/25 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 -z-10 size-96 rounded-full bg-brand-red/20 blur-[130px]" />
      <Card className="w-full max-w-md sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link to="/" aria-label={`${company.name} — Home`} className="inline-flex">
            <BrandMark />
          </Link>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-ember">
            <ShieldCheck className="size-3" /> Super Admin
          </span>
          <h1 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
            Super Admin Sign In
          </h1>
          <p className="mt-1 text-xs leading-5 text-white/60">
            Approve website changes and manage admin accounts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="super-email"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40" />
              <input
                id="super-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter super admin email"
                className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-3.5 text-base text-white placeholder:text-white/35 focus:border-brand-ember focus:outline-none focus:ring-2 focus:ring-brand-ember/20"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="super-password"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40" />
              <input
                id="super-password"
                type={visible ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-11 text-base text-white placeholder:text-white/35 focus:border-brand-ember focus:outline-none focus:ring-2 focus:ring-brand-ember/20"
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          {error && <Notice tone="error">{error}</Notice>}
          <Button type="submit" variant="corporate" size="lg" className="w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <ArrowUpRight className="size-4" />
          </Button>
        </form>

        <Link
          to="/"
          className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-3.5" /> Back to Website
        </Link>
      </Card>
    </div>
  );
}

type Tab = "approvals" | "admins" | "account";

function SuperDashboard({
  account,
  onSignedOut,
}: {
  account: AccountView;
  onSignedOut: () => void;
}) {
  const [tab, setTab] = useState<Tab>("approvals");
  const [pendingCount, setPendingCount] = useState(0);

  const handleLogout = () => {
    void api("/api/super/logout", { method: "POST" }).finally(onSignedOut);
  };

  const tabs: { id: Tab; label: string; icon: typeof Users }[] = [
    { id: "approvals", label: "Approvals", icon: ListChecks },
    { id: "admins", label: "Admin accounts", icon: Users },
    { id: "account", label: "Account & database", icon: KeyRound },
  ];

  return (
    <div className="min-h-svh bg-ink text-white">
      <header className="flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#0b0d18] px-4 sm:px-6">
        <Link to="/" aria-label={`${company.name} — Home`} className="inline-flex">
          <BrandMark />
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="hero" size="sm">
            <Link to="/admin">
              <LayoutDashboard className="size-3.5" /> Edit content
            </Link>
          </Button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-ember">
          <ShieldCheck className="size-3" /> Super Admin
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold">Super admin dashboard</h1>
        <p className="mt-1 text-sm text-white/60">
          Signed in as <span className="font-semibold text-white">{account.email}</span>
          {account.lastLoginAt ? ` · last sign-in ${account.lastLoginAt}` : ""}
        </p>

        <nav aria-label="Super admin sections" className="mt-6 flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                tab === id
                  ? "bg-gradient-to-r from-brand-red/30 to-brand-ember/10 text-white ring-1 ring-brand-red/50"
                  : "border border-white/10 bg-white/[0.03] text-white/65 hover:text-white"
              }`}
            >
              <Icon className="size-4" /> {label}
              {id === "approvals" && pendingCount > 0 && (
                <span className="rounded-full bg-amber-500/25 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-6">
          {tab === "approvals" && <Approvals onPendingCount={setPendingCount} />}
          {tab === "admins" && <AdminAccounts />}
          {tab === "account" && <AccountAndDatabase />}
        </div>
      </main>
    </div>
  );
}

// ---- Approvals ------------------------------------------------------------------------

function Approvals({ onPendingCount }: { onPendingCount: (count: number) => void }) {
  const [filter, setFilter] = useState<"Pending" | "Approved" | "Rejected" | "All">("Pending");
  const [changes, setChanges] = useState<ChangeRequest[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await api<ChangeRequest[]>(`/api/changes?status=${filter}`);
      setChanges(list);
      if (filter === "Pending") onPendingCount(list.length);
      else onPendingCount((await api<ChangeRequest[]>("/api/changes?status=Pending")).length);
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    }
  }, [filter, onPendingCount]);

  useEffect(() => {
    void load();
  }, [load]);

  const decide = async (change: ChangeRequest, approve: boolean) => {
    setBusy(change.id);
    try {
      await api(`/api/changes/${change.id}/${approve ? "approve" : "reject"}`, {
        method: "POST",
        body: { note: notes[change.id] ?? "" },
      });
      setMessage({
        tone: "ok",
        text: approve
          ? `Approved: “${change.name}” is now live on the website.`
          : `Rejected: “${change.name}” was not published.`,
      });
      await load();
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/60">
          Changes from admins wait here. Approve to publish them on the live website.
        </p>
        <div className="flex flex-wrap gap-2">
          {(["Pending", "Approved", "Rejected", "All"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filter === status
                  ? "bg-brand-red text-white"
                  : "border border-white/15 bg-white/[0.04] text-white/70 hover:text-white"
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            aria-label="Refresh"
            onClick={() => void load()}
            className="grid size-7 place-items-center rounded-full border border-white/15 text-white/60 hover:text-white"
          >
            <RefreshCw className="size-3.5" />
          </button>
        </div>
      </div>

      {message && (
        <Notice tone={message.tone} onClose={() => setMessage(null)}>
          {message.text}
        </Notice>
      )}

      {changes.length === 0 && (
        <Card>
          <p className="text-center text-sm text-white/55">
            {filter === "Pending" ? "Nothing is waiting for approval." : "No requests here."}
          </p>
        </Card>
      )}

      {changes.map((change) => (
        <Card key={change.id}>
          <ChangeDetails change={change} />
          {change.status === "Pending" && (
            <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
              <input
                type="text"
                value={notes[change.id] ?? ""}
                onChange={(e) => setNotes((prev) => ({ ...prev, [change.id]: e.target.value }))}
                placeholder="Note to the admin (optional)"
                maxLength={1000}
                className={`${inputClass} sm:flex-1`}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="corporate"
                  size="sm"
                  disabled={busy === change.id}
                  onClick={() => void decide(change, true)}
                >
                  <Check className="size-3.5" /> Approve &amp; publish
                </Button>
                <Button
                  type="button"
                  variant="hero"
                  size="sm"
                  disabled={busy === change.id}
                  onClick={() => void decide(change, false)}
                >
                  <X className="size-3.5" /> Reject
                </Button>
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

// ---- Admin accounts -------------------------------------------------------------------

interface AdminDraft {
  email: string;
  name: string;
  password: string;
  permissions: Permission[];
  active: boolean;
}

const emptyAdmin: AdminDraft = {
  email: "",
  name: "",
  password: "",
  permissions: ["products", "infrastructure", "quality"],
  active: true,
};

function AdminAccounts() {
  const [admins, setAdmins] = useState<AccountView[]>([]);
  /** null: no form; "": new admin; otherwise the email being edited. */
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<AdminDraft>(emptyAdmin);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setAdmins(await api<AccountView[]>("/api/super/admins"));
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const startEdit = (admin: AccountView | null) => {
    setMessage(null);
    setEditing(admin ? admin.email : "");
    setDraft(
      admin
        ? {
            email: admin.email,
            name: admin.name,
            password: "",
            permissions: admin.permissions,
            active: admin.active,
          }
        : emptyAdmin,
    );
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { email: _email, password, ...rest } = draft;
        await api(`/api/super/admins/${encodeURIComponent(editing)}`, {
          method: "PATCH",
          body: password ? { ...rest, password } : rest,
        });
        setMessage({ tone: "ok", text: `Saved ${draft.email}.` });
      } else {
        await api("/api/super/admins", { method: "POST", body: draft });
        setMessage({
          tone: "ok",
          text: `Created ${draft.email}. They can now sign in at /admin with this email and password.`,
        });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (admin: AccountView) => {
    try {
      await api(`/api/super/admins/${encodeURIComponent(admin.email)}`, {
        method: "PATCH",
        body: { active: !admin.active },
      });
      await load();
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    }
  };

  const remove = async (admin: AccountView) => {
    if (!window.confirm(`Delete the admin account ${admin.email}? They will be signed out.`)) {
      return;
    }
    try {
      await api(`/api/super/admins/${encodeURIComponent(admin.email)}`, { method: "DELETE" });
      setMessage({ tone: "ok", text: `Deleted ${admin.email}.` });
      await load();
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    }
  };

  const togglePermission = (permission: Permission) =>
    setDraft((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter((p) => p !== permission)
        : [...prev.permissions, permission],
    }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/60">
          Admins sign in at <span className="font-semibold text-white">/admin</span>. Choose which
          sections each admin can manage; their changes still need your approval.
        </p>
        <button
          type="button"
          onClick={() => startEdit(null)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-red px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-ember"
        >
          <UserPlus className="size-3.5" /> New admin
        </button>
      </div>

      {message && (
        <Notice tone={message.tone} onClose={() => setMessage(null)}>
          {message.text}
        </Notice>
      )}

      {editing !== null && (
        <Card>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <h2 className="font-display text-base font-bold sm:col-span-2">
              {editing ? `Edit ${editing}` : "New admin account"}
            </h2>
            <Field label="Name">
              <input
                required
                maxLength={160}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Email (used to sign in)">
              <input
                type="email"
                required
                disabled={Boolean(editing)}
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className={`${inputClass} disabled:opacity-60`}
              />
            </Field>
            <Field
              label={editing ? "New password" : "Password"}
              hint={
                editing
                  ? "Leave empty to keep the current password. A new one signs the admin out."
                  : "At least 10 characters. Share it with the admin privately."
              }
            >
              <input
                type="text"
                required={!editing}
                minLength={10}
                autoComplete="new-password"
                value={draft.password}
                onChange={(e) => setDraft({ ...draft, password: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Status">
              <select
                value={draft.active ? "active" : "disabled"}
                onChange={(e) => setDraft({ ...draft, active: e.target.value === "active" })}
                className={`${inputClass} bg-[#11142a]`}
              >
                <option value="active">Active (can sign in)</option>
                <option value="disabled">Disabled (cannot sign in)</option>
              </select>
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-[11px] font-bold uppercase tracking-wider text-white/65">
                Access
              </legend>
              <div className="flex flex-wrap gap-2">
                {PERMISSIONS.map((permission) => (
                  <label
                    key={permission}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                      draft.permissions.includes(permission)
                        ? "border-brand-ember/60 bg-brand-red/15 text-white"
                        : "border-white/15 bg-white/[0.03] text-white/65"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={draft.permissions.includes(permission)}
                      onChange={() => togglePermission(permission)}
                      className="accent-[#ef4444]"
                    />
                    {PERMISSION_LABELS[permission]}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" variant="corporate" size="sm" disabled={saving}>
                {saving ? "Saving…" : editing ? "Save changes" : "Create admin"}
              </Button>
              <Button type="button" variant="hero" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {admins.length === 0 ? (
        <Card>
          <p className="text-center text-sm text-white/55">No admin accounts yet.</p>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0b0d18]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/45">
              <tr>
                <th className="px-4 py-3 font-bold">Admin</th>
                <th className="px-4 py-3 font-bold">Access</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Last sign-in</th>
                <th className="px-4 py-3 font-bold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {admins.map((admin) => (
                <tr key={admin.email}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{admin.name}</p>
                    <p className="text-xs text-white/55">{admin.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/75">
                    {admin.permissions.length
                      ? admin.permissions.map((p) => PERMISSION_LABELS[p]).join(", ")
                      : "None"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void toggleActive(admin)}
                      title={admin.active ? "Click to disable" : "Click to enable"}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        admin.active
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-white/10 text-white/55"
                      }`}
                    >
                      {admin.active ? "Active" : "Disabled"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/55">
                    {admin.lastLoginAt ?? "Never"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(admin)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-white/80 hover:text-white"
                      >
                        <Pencil className="size-3" /> Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${admin.email}`}
                        onClick={() => void remove(admin)}
                        className="grid size-7 place-items-center rounded-lg border border-white/15 text-white/60 hover:border-brand-red hover:bg-brand-red/20 hover:text-white"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---- Account and database --------------------------------------------------------------

interface DbHealth {
  connected: boolean;
  database?: string;
  tables?: { name: string; rows: number }[];
}

function AccountAndDatabase() {
  const [dbHealth, setDbHealth] = useState<DbHealth | null>(null);
  const [dbError, setDbError] = useState("");

  const fetchDbHealth = useCallback(async () => {
    try {
      setDbHealth(await api<DbHealth>("/api/health/db"));
      setDbError("");
    } catch (err) {
      setDbHealth(null);
      setDbError(errorText(err));
    }
  }, []);

  useEffect(() => {
    void fetchDbHealth();
  }, [fetchDbHealth]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="size-4 text-brand-ember" />
            <h2 className="font-display text-base font-bold">Database</h2>
          </div>
          <button
            type="button"
            aria-label="Refresh database status"
            onClick={() => void fetchDbHealth()}
            className="grid size-8 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>
        {dbHealth?.connected ? (
          <>
            <p className="mt-2 text-sm text-emerald-300">
              Connected to <span className="font-semibold">{dbHealth.database}</span>
            </p>
            <ul className="mt-3 divide-y divide-white/10 text-sm">
              {(dbHealth.tables ?? []).map((table) => (
                <li key={table.name} className="flex justify-between py-1.5">
                  <span className="text-white/75">{table.name}</span>
                  <span className="tabular-nums text-white/55">{table.rows} rows</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-sm text-red-200">
            {dbError ? `Not connected (${dbError})` : "Checking…"}
          </p>
        )}
      </Card>

      <Card>
        <div className="flex items-center gap-2">
          <LayoutDashboard className="size-4 text-brand-ember" />
          <h2 className="font-display text-base font-bold">Edit website content</h2>
        </div>
        <p className="mt-2 text-sm leading-6 text-white/60">
          Open the admin dashboard to manage products, infrastructure, quality details and
          enquiries. Your own changes there go live immediately.
        </p>
        <Button asChild variant="corporate" size="sm" className="mt-4">
          <Link to="/admin">
            Open admin dashboard <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </Card>

      <div className="lg:col-span-2">
        <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold">
          <KeyRound className="size-4 text-brand-ember" /> Change your password
        </h2>
        <PasswordForm />
      </div>
    </div>
  );
}
