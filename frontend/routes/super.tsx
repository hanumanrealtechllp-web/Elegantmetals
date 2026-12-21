import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { BrandMark } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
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

interface SuperSession {
  authenticated: boolean;
  email?: string;
  lastLoginAt?: string | null;
}

interface DbHealth {
  connected: boolean;
  database?: string;
  tables?: { name: string; rows: number }[];
}

const inputClass =
  "h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-3.5 text-base text-white placeholder:text-white/35 focus:border-brand-ember focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-brand-ember/20";
const labelClass = "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65";

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    return ((await res.json()) as { error?: string }).error ?? fallback;
  } catch {
    return fallback;
  }
}

function SuperAdminPage() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<SuperSession>({ authenticated: false });

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch("/api/super/session");
      setSession(res.ok ? ((await res.json()) as SuperSession) : { authenticated: false });
    } catch {
      setSession({ authenticated: false });
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  if (!ready) return <div className="min-h-svh bg-ink" />;
  if (!session.authenticated) return <SuperLogin onSignedIn={loadSession} />;
  return (
    <SuperDashboard session={session} onSignedOut={() => setSession({ authenticated: false })} />
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-ink-gradient px-4 py-10 text-white">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" />
      <div className="pointer-events-none absolute -left-32 top-10 -z-10 size-96 rounded-full bg-brand-purple/25 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 -z-10 size-96 rounded-full bg-brand-red/20 blur-[130px]" />
      {children}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b0d18]/95 p-6 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-8 ${className}`}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent" />
      {children}
    </div>
  );
}

function Alert({ tone, children }: { tone: "error" | "ok"; children: React.ReactNode }) {
  const styles =
    tone === "error"
      ? "border-brand-red/40 bg-brand-red/15 text-red-200"
      : "border-emerald-400/40 bg-emerald-500/15 text-emerald-200";
  return (
    <p role="alert" className={`rounded-xl border px-3 py-2 text-xs font-medium ${styles}`}>
      {children}
    </p>
  );
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40" />
        <input
          id={id}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} pr-11`}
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
  );
}

function SuperLogin({ onSignedIn }: { onSignedIn: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/super/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError(await readError(res, "Sign in failed."));
        return;
      }
      setError("");
      await onSignedIn();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <Card className="w-full max-w-md">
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
            Full access to the website, the admin dashboard and the database.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="super-email" className={labelClass}>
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
                className={inputClass}
              />
            </div>
          </div>
          <PasswordInput
            id="super-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Enter password"
          />
          {error && <Alert tone="error">{error}</Alert>}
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
    </Shell>
  );
}

function SuperDashboard({
  session,
  onSignedOut,
}: {
  session: SuperSession;
  onSignedOut: () => void;
}) {
  const [dbHealth, setDbHealth] = useState<DbHealth | null>(null);
  const [dbError, setDbError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<{ tone: "error" | "ok"; text: string }>();
  const [savingPassword, setSavingPassword] = useState(false);

  const fetchDbHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health/db");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setDbHealth((await res.json()) as DbHealth);
      setDbError("");
    } catch (err) {
      setDbHealth(null);
      setDbError(err instanceof Error ? err.message : "MySQL not reachable");
    }
  }, []);

  useEffect(() => {
    void fetchDbHealth();
  }, [fetchDbHealth]);

  const handleLogout = () => {
    void fetch("/api/super/logout", { method: "POST" }).finally(onSignedOut);
  };

  const handlePasswordChange = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ tone: "error", text: "The new passwords do not match." });
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/super/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        setPasswordMessage({ tone: "error", text: await readError(res, "Could not save.") });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage({ tone: "ok", text: "Password changed and saved to the database." });
    } catch {
      setPasswordMessage({ tone: "error", text: "Could not reach the server." });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="min-h-svh bg-ink text-white">
      <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#0b0d18] px-5">
        <Link to="/" aria-label={`${company.name} — Home`} className="inline-flex">
          <BrandMark />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-ember">
          <ShieldCheck className="size-3" /> Super Admin
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-white/60">
          Signed in as <span className="font-semibold text-white">{session.email}</span>
          {session.lastLoginAt ? ` · last sign-in ${session.lastLoginAt}` : ""}
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Card>
            <div className="flex items-center gap-2">
              <LayoutDashboard className="size-4 text-brand-ember" />
              <h2 className="font-display text-base font-bold">Admin dashboard</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-white/60">
              Your super admin session also signs you in to the admin dashboard: products,
              infrastructure and enquiries.
            </p>
            <Button asChild variant="corporate" size="lg" className="mt-5">
              <Link to="/admin">
                Open admin dashboard <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </Card>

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

          <Card className="lg:col-span-2">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-brand-ember" />
              <h2 className="font-display text-base font-bold">Change password</h2>
            </div>
            <form onSubmit={handlePasswordChange} className="mt-4 grid gap-4 sm:grid-cols-3">
              <PasswordInput
                id="current-password"
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
                placeholder="Current password"
              />
              <PasswordInput
                id="new-password"
                label="New password"
                value={newPassword}
                onChange={setNewPassword}
                autoComplete="new-password"
                placeholder="At least 10 characters"
              />
              <PasswordInput
                id="confirm-password"
                label="Confirm new password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                placeholder="Repeat new password"
              />
              <div className="flex flex-col gap-3 sm:col-span-3 sm:flex-row sm:items-center">
                <Button type="submit" variant="corporate" size="lg" disabled={savingPassword}>
                  {savingPassword ? "Saving…" : "Save new password"}
                </Button>
                {passwordMessage && (
                  <Alert tone={passwordMessage.tone}>{passwordMessage.text}</Alert>
                )}
              </div>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
