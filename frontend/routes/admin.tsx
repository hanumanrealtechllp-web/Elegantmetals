import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  History,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  ShieldCheck,
  Warehouse,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { ContentManager } from "@/components/admin/ContentManager";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";
import { PasswordForm } from "@/components/admin/PasswordForm";
import {
  api,
  ChangeDetails,
  errorText,
  Notice,
  type AccountView,
  type ChangeRequest,
  type Permission,
} from "@/components/admin/shared";
import { company } from "@/data/products";
import { pageHead } from "@/data/seo";

export const Route = createFileRoute("/admin")({
  component: AdminDashboardPage,
  head: () => {
    const head = pageHead(
      "Admin Dashboard | Elegant Metals & Minerals Pvt Ltd",
      "Manage products, infrastructure, quality details and customer enquiries for Elegant Metals & Minerals Pvt Ltd.",
      "/admin",
    );
    return { ...head, meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
});

type Section = Permission | "requests" | "account";

const SECTIONS: { id: Section; label: string; icon: typeof Package; needs?: Permission }[] = [
  { id: "products", label: "Products", icon: Package, needs: "products" },
  { id: "infrastructure", label: "Infrastructure", icon: Warehouse, needs: "infrastructure" },
  { id: "quality", label: "Quality", icon: ClipboardCheck, needs: "quality" },
  { id: "enquiries", label: "Enquiries", icon: Inbox, needs: "enquiries" },
  { id: "requests", label: "My requests", icon: History },
  { id: "account", label: "My password", icon: KeyRound },
];

function AdminDashboardPage() {
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<AccountView | null>(null);

  useEffect(() => {
    api<{ authenticated: boolean; account?: AccountView }>("/api/auth/session")
      .then((data) => setAccount(data.authenticated ? (data.account ?? null) : null))
      .catch(() => setAccount(null))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <div className="min-h-svh bg-ink" />;
  if (!account) return <AdminLogin onSignedIn={setAccount} />;
  return <AdminConsole account={account} onSignedOut={() => setAccount(null)} />;
}

function AdminLogin({ onSignedIn }: { onSignedIn: (account: AccountView) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await api<{ account: AccountView }>("/api/auth/login", {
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

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0b0d18]/95 p-6 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-8">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent" />
        <div className="flex flex-col items-center text-center">
          <Link to="/" aria-label={`${company.name} — Home`} className="inline-flex">
            <BrandMark />
          </Link>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-ember">
            <Lock className="size-3" /> Admin Portal
          </span>
          <h1 className="mt-3 font-display text-xl font-bold text-white sm:text-2xl">
            Sign in to Dashboard
          </h1>
          <p className="mt-1 text-xs leading-5 text-white/60">
            Use the email and password your super admin created for you.
          </p>
        </div>

        <form onSubmit={handleLogin} className="admin-sign-in mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/70" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-3.5 text-base text-white placeholder:text-white/35 focus:border-brand-ember focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-brand-ember/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/70" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-11 text-base text-white placeholder:text-white/35 focus:border-brand-ember focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-brand-ember/20"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-white/70 hover:text-white"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {error && <Notice tone="error">{error}</Notice>}

          <Button type="submit" variant="corporate" size="lg" className="w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to Admin"} <ArrowUpRight className="size-4" />
          </Button>
        </form>

        <Link
          to="/"
          className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-3.5" /> Back to Website
        </Link>
      </div>
    </div>
  );
}

function AdminConsole({ account, onSignedOut }: { account: AccountView; onSignedOut: () => void }) {
  const isSuper = account.role === "super";
  const sections = SECTIONS.filter(
    (s) =>
      (!s.needs || account.permissions.includes(s.needs)) &&
      // A super admin reviews requests on /super, not here.
      !(isSuper && s.id === "requests"),
  );
  const [section, setSection] = useState<Section>(sections[0]?.id ?? "account");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [changes, setChanges] = useState<ChangeRequest[]>([]);

  const loadChanges = useCallback(async () => {
    if (isSuper) return;
    try {
      setChanges(await api<ChangeRequest[]>("/api/changes"));
    } catch {
      // The requests section shows its own state; ignore here.
    }
  }, [isSuper]);

  useEffect(() => {
    void loadChanges();
  }, [loadChanges]);

  const handleLogout = () => {
    void api("/api/auth/logout", { method: "POST" }).finally(onSignedOut);
  };

  const pendingCount = changes.filter((c) => c.status === "Pending").length;
  const current = SECTIONS.find((s) => s.id === section)!;

  return (
    <div className="min-h-svh bg-ink text-white">
      <div className="flex min-h-svh">
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-68 shrink-0 flex-col border-r border-white/10 bg-[#0b0d18] transition-transform duration-300 lg:sticky lg:top-0 lg:h-svh lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <Link to="/" aria-label={`${company.name} — Home`} className="inline-flex">
              <BrandMark />
            </Link>
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="grid size-8 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="px-4 py-4">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
              Admin Console
            </p>
            <nav aria-label="Admin sections" className="mt-2.5 grid gap-1.5">
              {sections.map(({ id, label, icon: Icon }) => {
                const active = section === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSection(id);
                      setSidebarOpen(false);
                    }}
                    className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
                      active
                        ? "bg-gradient-to-r from-brand-red/25 to-brand-ember/10 text-white ring-1 ring-brand-red/50"
                        : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`size-4 ${active ? "text-brand-ember" : "text-white/50 group-hover:text-white"}`}
                      />
                      {label}
                    </span>
                    {id === "requests" && pendingCount > 0 && (
                      <span className="rounded-full bg-amber-500/25 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            {sections.length <= 2 && (
              <p className="mt-4 px-3 text-xs leading-5 text-white/50">
                Ask your super admin for access to more sections.
              </p>
            )}

            <p className="mt-6 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
              Website
            </p>
            <div className="mt-2.5 grid gap-1.5">
              {isSuper && (
                <Link
                  to="/super"
                  className="group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/65 hover:bg-white/[0.06] hover:text-white"
                >
                  <ShieldCheck className="size-4 text-white/50 group-hover:text-white" />
                  Super admin dashboard
                </Link>
              )}
              <Link
                to="/"
                className="group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/65 hover:bg-white/[0.06] hover:text-white"
              >
                <ArrowUpRight className="size-4 text-white/50 group-hover:text-white" />
                View live website
              </Link>
            </div>
          </div>

          <div className="mt-auto border-t border-white/10 p-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-ember">
                <ShieldCheck className="size-3" /> {isSuper ? "Super admin" : "Admin"}
              </p>
              <p className="mt-1 truncate text-xs font-semibold text-white">{account.name}</p>
              <p className="truncate text-[11px] text-white/55">{account.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-red/30 bg-brand-red/10 px-3 py-2 text-xs font-semibold text-red-200 transition-colors hover:bg-brand-red/20 hover:text-white"
            >
              <LogOut className="size-3.5" /> Sign out
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-ink-gradient">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 bg-ink/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="grid size-9 place-items-center rounded-lg border border-white/15 bg-white/[0.05] text-white hover:bg-white/10 lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-ember">
                Admin / {current.label}
              </p>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                {current.label}
              </h1>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {(section === "products" || section === "infrastructure" || section === "quality") && (
              <ContentManager
                entity={section}
                isSuper={isSuper}
                pending={changes}
                onSubmitted={() => void loadChanges()}
              />
            )}
            {section === "enquiries" && <EnquiriesManager />}
            {section === "requests" && <MyRequests changes={changes} onChanged={loadChanges} />}
            {section === "account" && <PasswordForm />}
          </main>
        </div>
      </div>
    </div>
  );
}

function MyRequests({
  changes,
  onChanged,
}: {
  changes: ChangeRequest[];
  onChanged: () => Promise<void>;
}) {
  const [error, setError] = useState("");

  const withdraw = async (id: string) => {
    if (!window.confirm("Withdraw this request? It will not be reviewed.")) return;
    try {
      await api(`/api/changes/${id}`, { method: "DELETE" });
      await onChanged();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-white/60">
        Every change you make waits here until the super admin approves or rejects it. Approved
        changes are live on the website.
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      {changes.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-6 text-center text-xs text-white/55">
          You have not requested any changes yet.
        </div>
      )}
      {changes.map((change) => (
        <div key={change.id} className="rounded-2xl border border-white/10 bg-[#0d1020] p-4 sm:p-5">
          <ChangeDetails change={change} />
          {change.status === "Pending" && (
            <button
              type="button"
              onClick={() => void withdraw(change.id)}
              className="mt-3 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/70 hover:text-white"
            >
              Withdraw request
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
