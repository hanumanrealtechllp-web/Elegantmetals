import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  EyeOff,
  ImagePlus,
  Inbox,
  Layers3,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Ruler,
  Search,
  Trash2,
  Warehouse,
  X,
} from "lucide-react";
import { BrandMark } from "@/frontend/components/SiteHeader";
import { Button } from "@/frontend/components/ui/button";
import { applicationAreas, company, products as defaultProducts } from "@/data/products";
import { pageHead } from "@/data/seo";

export const Route = createFileRoute("/admin")({
  component: AdminDashboardPage,
  head: () =>
    pageHead(
      "Admin Dashboard | Elegant Metals & Minerals Pvt Ltd",
      "Manage products, infrastructure assets, and customer enquiries for Elegant Metals & Minerals Pvt Ltd.",
      "/admin",
    ),
});

type AdminSection = "products" | "infrastructure" | "enquiries";
type EnquiryStatus = "New" | "In Review" | "Quoted";

export interface AdminEnquiry {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  product: string;
  size: string;
  quantity: string;
  message: string;
  createdAt: string;
  status: EnquiryStatus;
}

interface AdminProduct {
  slug: string;
  title: string;
  heading: string;
  category: string;
  description: string;
  sizes: string[];
  image: string;
  alt: string;
}

interface AdminInfraTile {
  id: string;
  label: string;
  category: string;
  src: string;
  alt: string;
  status: "Active" | "Draft";
}

interface DbHealth {
  connected: boolean;
  database: string;
  tables: { name: string; rows: number }[];
}

const navItems: { id: AdminSection; label: string; icon: typeof Package }[] = [
  { id: "products", label: "Products", icon: Package },
  { id: "infrastructure", label: "Infrastructure", icon: Warehouse },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
];

function ImageUploadField({
  value,
  onChange,
  inputId,
}: {
  value: string;
  onChange: (nextValue: string) => void;
  inputId: string;
}) {
  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:col-span-2">
      <label
        htmlFor={inputId}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white transition hover:border-brand-ember/60 hover:bg-white/[0.1]"
      >
        <ImagePlus className="size-3.5 text-brand-ember" />
        Upload Image
      </label>
      <input id={inputId} type="file" accept="image/*" onChange={handleFile} className="sr-only" />
      <input
        type="text"
        value={value.startsWith("data:") ? "" : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          value.startsWith("data:") ? "Uploaded image selected" : "Or paste image URL..."
        }
        className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
      />
      {value && (
        <div className="flex items-center gap-2">
          <img
            src={value}
            alt="Preview"
            className="size-9 rounded-lg border border-white/15 object-cover"
          />
          <button
            type="button"
            aria-label="Clear image"
            onClick={() => onChange("")}
            className="grid size-7 place-items-center rounded-lg border border-white/15 bg-white/[0.05] text-white/60 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

function AdminDashboardPage() {
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [section, setSection] = useState<AdminSection>("products");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dbHealth, setDbHealth] = useState<DbHealth | null>(null);
  const [dbError, setDbError] = useState("");
  const [syncingSchema, setSyncingSchema] = useState(false);

  // Products state
  const [productsList, setProductsList] = useState<AdminProduct[]>([]);
  const [productQuery, setProductQuery] = useState("");
  const [newSizeInputs, setNewSizeInputs] = useState<Record<string, string>>({});
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProdTitle, setNewProdTitle] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdSizes, setNewProdSizes] = useState("");
  const [newProdImage, setNewProdImage] = useState("");

  // Infrastructure state
  const [infraTiles, setInfraTiles] = useState<AdminInfraTile[]>([]);
  const [infraFilter, setInfraFilter] = useState<"All" | "Active" | "Draft">("All");
  const [infraQuery, setInfraQuery] = useState("");
  const [showNewInfra, setShowNewInfra] = useState(false);
  const [newInfraLabel, setNewInfraLabel] = useState("");
  const [newInfraCategory, setNewInfraCategory] = useState("");
  const [newInfraImage, setNewInfraImage] = useState("");

  // Enquiries state
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<"All" | EnquiryStatus>("All");
  const [enquiryQuery, setEnquiryQuery] = useState("");
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>("");

  const fetchDbHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health/db");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as DbHealth;
      setDbHealth(data);
      setDbError("");
    } catch (err) {
      setDbHealth(null);
      setDbError(err instanceof Error ? err.message : "MySQL not reachable");
    }
  }, []);

  const fetchProducts = useCallback(async (q = "") => {
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as AdminProduct[];
      setProductsList(data);
    } catch {
      // Handled by dbHealth banner
    }
  }, []);

  const fetchInfra = useCallback(async (status = "All", q = "") => {
    try {
      const params = new URLSearchParams();
      if (status !== "All") params.set("status", status);
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/infrastructure?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as AdminInfraTile[];
      setInfraTiles(data);
    } catch {
      // Handled by dbHealth banner
    }
  }, []);

  const fetchEnquiries = useCallback(async (status = "All", q = "") => {
    try {
      const params = new URLSearchParams();
      if (status !== "All") params.set("status", status);
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/enquiries?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as AdminEnquiry[];
      setEnquiries(data);
      setSelectedEnquiryId((prev) => prev || data[0]?.id || "");
    } catch {
      // Handled by dbHealth banner
    }
  }, []);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data: { authenticated?: boolean }) => setAuthenticated(data.authenticated === true))
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    void fetchDbHealth();
  }, [authenticated, fetchDbHealth]);

  useEffect(() => {
    if (!authenticated) return;
    void fetchProducts(productQuery);
  }, [authenticated, productQuery, fetchProducts]);

  useEffect(() => {
    if (!authenticated) return;
    void fetchInfra(infraFilter, infraQuery);
  }, [authenticated, infraFilter, infraQuery, fetchInfra]);

  useEffect(() => {
    if (!authenticated) return;
    void fetchEnquiries(enquiryFilter, enquiryQuery);
  }, [authenticated, enquiryFilter, enquiryQuery, fetchEnquiries]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setLoginError(data.error ?? "Sign in failed.");
        return;
      }
      setLoginError("");
      setAuthenticated(true);
    } catch {
      setLoginError("Could not reach the server.");
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setLoginPassword("");
    setSidebarOpen(false);
    void fetch("/api/auth/logout", { method: "POST" });
  };

  const handleSyncSchema = async () => {
    setSyncingSchema(true);
    try {
      await fetch("/api/schema/sync", { method: "POST" });
      await fetchDbHealth();
    } finally {
      setSyncingSchema(false);
    }
  };

  const handleCreateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newProdTitle.trim()) return;
    const sizes = newProdSizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newProdTitle.trim(),
        heading: newProdTitle.trim(),
        category: newProdCategory.trim() || "Steel section",
        description: newProdDesc.trim() || `${newProdTitle.trim()} industrial steel product.`,
        sizes: sizes.length > 0 ? sizes : ["Standard"],
        image: newProdImage.trim() || defaultProducts[0]!.image,
      }),
    });
    setNewProdTitle("");
    setNewProdCategory("");
    setNewProdDesc("");
    setNewProdSizes("");
    setNewProdImage("");
    setShowNewProduct(false);
    await fetchProducts(productQuery);
    await fetchDbHealth();
  };

  const addProductSize = async (slug: string) => {
    const val = (newSizeInputs[slug] ?? "").trim();
    if (!val) return;
    const target = productsList.find((p) => p.slug === slug);
    if (!target || target.sizes.includes(val)) return;
    const nextSizes = [...target.sizes, val];
    await fetch(`/api/products/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sizes: nextSizes }),
    });
    setNewSizeInputs((prev) => ({ ...prev, [slug]: "" }));
    await fetchProducts(productQuery);
  };

  const removeProductSize = async (slug: string, sizeToRemove: string) => {
    const target = productsList.find((p) => p.slug === slug);
    if (!target) return;
    const nextSizes = target.sizes.filter((s) => s !== sizeToRemove);
    await fetch(`/api/products/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sizes: nextSizes }),
    });
    await fetchProducts(productQuery);
  };

  const deleteProduct = async (slug: string) => {
    await fetch(`/api/products/${encodeURIComponent(slug)}`, { method: "DELETE" });
    await fetchProducts(productQuery);
    await fetchDbHealth();
  };

  const resetProducts = async () => {
    await fetch("/api/products/reset", { method: "POST" });
    await fetchProducts(productQuery);
    await fetchDbHealth();
  };

  const handleCreateInfra = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newInfraLabel.trim()) return;
    await fetch("/api/infrastructure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: newInfraLabel.trim(),
        category: newInfraCategory.trim() || "Stockyard bay",
        src: newInfraImage.trim() || defaultProducts[0]!.image,
        status: "Active",
      }),
    });
    setNewInfraLabel("");
    setNewInfraCategory("");
    setNewInfraImage("");
    setShowNewInfra(false);
    await fetchInfra(infraFilter, infraQuery);
    await fetchDbHealth();
  };

  const toggleInfraStatus = async (tile: AdminInfraTile) => {
    const nextStatus = tile.status === "Active" ? "Draft" : "Active";
    await fetch(`/api/infrastructure/${encodeURIComponent(tile.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    await fetchInfra(infraFilter, infraQuery);
  };

  const deleteInfra = async (id: string) => {
    await fetch(`/api/infrastructure/${encodeURIComponent(id)}`, { method: "DELETE" });
    await fetchInfra(infraFilter, infraQuery);
    await fetchDbHealth();
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await fetchEnquiries(enquiryFilter, enquiryQuery);
  };

  const deleteEnquiry = async (id: string) => {
    await fetch(`/api/enquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (selectedEnquiryId === id) setSelectedEnquiryId("");
    await fetchEnquiries(enquiryFilter, enquiryQuery);
    await fetchDbHealth();
  };

  const selectedEnquiry = enquiries.find((e) => e.id === selectedEnquiryId) ?? enquiries[0] ?? null;

  const newEnquiryCount = enquiries.filter((e) => e.status === "New").length;
  const totalSizes = productsList.reduce((acc, p) => acc + p.sizes.length, 0);
  const activeInfraCount = infraTiles.filter((t) => t.status === "Active").length;

  if (!authReady) {
    return <div className="min-h-svh bg-ink" />;
  }

  if (!authenticated) {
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
              Enter your administrator email and password to manage products, infrastructure, and
              enquiries.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/65"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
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
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] pl-10 pr-11 text-base text-white placeholder:text-white/35 focus:border-brand-ember focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-brand-ember/20"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="rounded-xl border border-brand-red/40 bg-brand-red/15 px-3 py-2 text-xs font-medium text-red-200"
              >
                {loginError}
              </p>
            )}

            <Button type="submit" variant="corporate" size="lg" className="w-full">
              Sign in to Admin <ArrowUpRight className="size-4" />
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
          className={`fixed inset-y-0 left-0 z-50 flex w-68 shrink-0 flex-col border-r border-white/10 bg-[#0b0d18] transition-transform duration-300 lg:static lg:translate-x-0 ${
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
              {navItems.map(({ id, label, icon: Icon }) => {
                const active = section === id;
                const badge =
                  id === "products"
                    ? productsList.length
                    : id === "infrastructure"
                      ? activeInfraCount
                      : newEnquiryCount;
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
                        ? "bg-gradient-to-r from-brand-red/25 to-brand-ember/10 text-white ring-1 ring-brand-red/50 shadow-[0_8px_24px_-8px_rgba(239,68,68,0.45)]"
                        : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`size-4 ${
                          active ? "text-brand-ember" : "text-white/50 group-hover:text-white"
                        }`}
                      />
                      <span>{label}</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        active ? "bg-brand-red text-white" : "bg-white/10 text-white/70"
                      }`}
                    >
                      {badge}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-ember">
                Laragon MySQL
              </p>
              <p className="mt-1 text-xs text-white/70">
                {dbHealth ? `Connected · ${dbHealth.database}` : dbError || "Connecting..."}
              </p>
              {dbHealth && (
                <p className="mt-0.5 text-[10px] text-white/45">
                  {dbHealth.tables.length} synced tables
                </p>
              )}
            </div>
            <Link
              to="/"
              className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-brand-red/50 hover:bg-white/[0.08] hover:text-white"
            >
              <ArrowLeft className="size-3.5" />
              Back to Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-red/30 bg-brand-red/10 px-3 py-2 text-xs font-semibold text-red-200 transition-colors hover:border-brand-red/60 hover:bg-brand-red/20 hover:text-white"
            >
              <LogOut className="size-3.5" />
              Sign out
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-ink-gradient">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-ink/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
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
                  Admin / {section}
                </p>
                <h1 className="font-display text-base font-bold capitalize text-white sm:text-lg">
                  {section} Management
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSyncSchema}
                disabled={syncingSchema}
                className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:border-brand-ember/60 hover:text-white sm:inline-flex"
              >
                <Database className="size-3.5 text-emerald-400" />
                <RefreshCw className={`size-3 ${syncingSchema ? "animate-spin" : ""}`} />
                Sync MySQL Schema
              </button>
              <Button asChild variant="corporate" size="sm">
                <Link to="/contact">
                  View Enquiry Form <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {dbError && (
              <div className="mb-5 rounded-xl border border-brand-red/40 bg-brand-red/15 px-4 py-3 text-xs text-red-100">
                MySQL connection warning: {dbError}. Ensure Laragon MySQL is running on port 3306.
              </div>
            )}

            <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
              {[
                { label: "Product Categories", value: productsList.length, icon: Package },
                { label: "Listed Dimensions", value: totalSizes, icon: Ruler },
                {
                  label: "Active Yard Assets",
                  value: `${activeInfraCount}/${infraTiles.length}`,
                  icon: Warehouse,
                },
                { label: "Pending Enquiries", value: newEnquiryCount, icon: Inbox },
              ].map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      {label}
                    </span>
                    <Icon className="size-4 text-brand-ember" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-white">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {section === "products" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      Steel Product Catalogue (MySQL)
                    </h2>
                    <p className="text-xs text-white/60">
                      Create, filter, update dimensions, or delete products stored in MySQL.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/40" />
                      <input
                        type="text"
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        placeholder="Filter products..."
                        className="rounded-xl border border-white/15 bg-white/[0.04] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNewProduct((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-red px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-ember"
                    >
                      <Plus className="size-3.5" /> Add Product
                    </button>
                    <button
                      type="button"
                      onClick={resetProducts}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/80 transition-colors hover:border-brand-red/50 hover:text-white"
                    >
                      <RotateCcw className="size-3.5" /> Reset
                    </button>
                  </div>
                </div>

                {showNewProduct && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="grid gap-3 rounded-2xl border border-brand-red/40 bg-[#0d1020] p-4 sm:grid-cols-2"
                  >
                    <input
                      type="text"
                      required
                      value={newProdTitle}
                      onChange={(e) => setNewProdTitle(e.target.value)}
                      placeholder="Product name (e.g. Steel Ingots)"
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      placeholder="Category (e.g. Cast steel section)"
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newProdSizes}
                      onChange={(e) => setNewProdSizes(e.target.value)}
                      placeholder="Sizes comma-separated (e.g. 100 × 100 mm, 140 × 140 mm)"
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      placeholder="Short description"
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none sm:col-span-2"
                    />
                    <ImageUploadField
                      inputId="new-product-image"
                      value={newProdImage}
                      onChange={setNewProdImage}
                    />
                    <div className="flex gap-2 sm:col-span-2">
                      <Button type="submit" variant="corporate" size="sm">
                        Save Product to MySQL
                      </Button>
                      <Button
                        type="button"
                        variant="hero"
                        size="sm"
                        onClick={() => setShowNewProduct(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}

                <div className="grid gap-4 lg:grid-cols-3">
                  {productsList.map((item) => (
                    <article
                      key={item.slug}
                      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1020] shadow-lg"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.alt}
                          className="size-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                          {item.category}
                        </span>
                        <button
                          type="button"
                          aria-label={`Delete ${item.heading}`}
                          onClick={() => deleteProduct(item.slug)}
                          className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-black/65 text-white/75 transition hover:bg-brand-red hover:text-white"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-bold text-white">
                            {item.heading}
                          </h3>
                          <Link
                            to="/products/$productSlug"
                            params={{ productSlug: item.slug }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ember hover:underline"
                          >
                            Live <ArrowUpRight className="size-3" />
                          </Link>
                        </div>
                        <p className="mt-1.5 text-xs leading-5 text-white/60">{item.description}</p>

                        <div className="mt-4">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                            Listed Sizes ({item.sizes.length})
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.sizes.map((size) => (
                              <span
                                key={size}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold tabular-nums text-white"
                              >
                                {size}
                                {item.sizes.length > 1 && (
                                  <button
                                    type="button"
                                    aria-label={`Remove ${size}`}
                                    onClick={() => removeProductSize(item.slug, size)}
                                    className="text-white/45 hover:text-brand-red"
                                  >
                                    <Trash2 className="size-3" />
                                  </button>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-auto pt-4">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newSizeInputs[item.slug] ?? ""}
                              onChange={(e) =>
                                setNewSizeInputs((prev) => ({
                                  ...prev,
                                  [item.slug]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void addProductSize(item.slug);
                                }
                              }}
                              placeholder="Add dimension (e.g. 160 × 160 mm)"
                              className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-brand-ember focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => void addProductSize(item.slug)}
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-red px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-brand-ember"
                            >
                              <Plus className="size-3.5" /> Add
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {section === "infrastructure" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-ember">
                        <MapPin className="size-3.5" /> Stockyard &amp; Handling Facility
                      </span>
                      <h2 className="mt-1 font-display text-lg font-bold text-white">
                        {company.name}
                      </h2>
                      <p className="mt-1 text-xs text-white/65">{company.address}</p>
                    </div>
                    <Button asChild variant="corporate" size="sm">
                      <Link to="/infrastructure">
                        Open Infrastructure Page <ArrowUpRight className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {(["All", "Active", "Draft"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setInfraFilter(status)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                            infraFilter === status
                              ? "bg-brand-red text-white"
                              : "border border-white/15 bg-white/[0.04] text-white/70 hover:text-white"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/40" />
                        <input
                          type="text"
                          value={infraQuery}
                          onChange={(e) => setInfraQuery(e.target.value)}
                          placeholder="Filter yard assets..."
                          className="rounded-xl border border-white/15 bg-white/[0.04] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowNewInfra((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-red px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-ember"
                      >
                        <Plus className="size-3.5" /> Add Asset
                      </button>
                    </div>
                  </div>

                  {showNewInfra && (
                    <form
                      onSubmit={handleCreateInfra}
                      className="mb-4 grid gap-3 rounded-2xl border border-brand-red/40 bg-[#0d1020] p-4 sm:grid-cols-2"
                    >
                      <input
                        type="text"
                        required
                        value={newInfraLabel}
                        onChange={(e) => setNewInfraLabel(e.target.value)}
                        placeholder="Asset label (e.g. Overhead crane bay)"
                        className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newInfraCategory}
                        onChange={(e) => setNewInfraCategory(e.target.value)}
                        placeholder="Category (e.g. Material handling)"
                        className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                      />
                      <ImageUploadField
                        inputId="new-infra-image"
                        value={newInfraImage}
                        onChange={setNewInfraImage}
                      />
                      <div className="flex gap-2 sm:col-span-2">
                        <Button type="submit" variant="corporate" size="sm">
                          Save Asset to MySQL
                        </Button>
                        <Button
                          type="button"
                          variant="hero"
                          size="sm"
                          onClick={() => setShowNewInfra(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {infraTiles.map((tile) => (
                      <article
                        key={tile.id}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1020]"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <img
                            src={tile.src}
                            alt={tile.alt}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                          <span
                            className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              tile.status === "Active"
                                ? "bg-emerald-500/90 text-white"
                                : "bg-zinc-700/90 text-white/80"
                            }`}
                          >
                            {tile.status}
                          </span>
                        </div>
                        <div className="p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-ember">
                            {tile.id} · {tile.category}
                          </p>
                          <h4 className="mt-1 font-display text-sm font-bold text-white">
                            {tile.label}
                          </h4>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => void toggleInfraStatus(tile)}
                              className="flex-1 rounded-lg border border-white/15 bg-white/[0.04] py-1.5 text-xs font-semibold text-white/80 transition hover:border-brand-red/50 hover:text-white"
                            >
                              Mark {tile.status === "Active" ? "Draft" : "Active"}
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${tile.label}`}
                              onClick={() => void deleteInfra(tile.id)}
                              className="grid size-8 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-white/60 transition hover:border-brand-red hover:bg-brand-red/20 hover:text-white"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white/80">
                    Supported Industrial Sectors ({applicationAreas.length})
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {applicationAreas.map((area, idx) => (
                      <div
                        key={area.title}
                        className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-red/20 text-xs font-bold text-brand-ember">
                          0{idx + 1}
                        </span>
                        <div>
                          <p className="font-display text-sm font-bold text-white">{area.title}</p>
                          <p className="mt-0.5 text-xs text-white/60">{area.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section === "enquiries" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {(["All", "New", "In Review", "Quoted"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setEnquiryFilter(status)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          enquiryFilter === status
                            ? "bg-brand-red text-white"
                            : "border border-white/15 bg-white/[0.04] text-white/70 hover:text-white"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={enquiryQuery}
                      onChange={(e) => setEnquiryQuery(e.target.value)}
                      placeholder="Search company, name, product..."
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
                  <div className="space-y-2.5">
                    {enquiries.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-6 text-center text-xs text-white/55">
                        No enquiries match your current filter.
                      </div>
                    ) : (
                      enquiries.map((item) => {
                        const active = selectedEnquiry?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedEnquiryId(item.id)}
                            className={`w-full rounded-2xl border p-4 text-left transition ${
                              active
                                ? "border-brand-red/60 bg-white/[0.08]"
                                : "border-white/10 bg-[#0d1020] hover:border-white/25"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold tabular-nums text-brand-ember">
                                {item.id} · {item.product}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  item.status === "New"
                                    ? "bg-brand-red/25 text-brand-ember"
                                    : item.status === "In Review"
                                      ? "bg-amber-500/20 text-amber-300"
                                      : "bg-emerald-500/20 text-emerald-300"
                                }`}
                              >
                                {item.status === "Quoted" ? (
                                  <CheckCircle2 className="size-3" />
                                ) : (
                                  <Clock className="size-3" />
                                )}
                                {item.status}
                              </span>
                            </div>
                            <p className="mt-1.5 font-display text-sm font-bold text-white">
                              {item.companyName}
                            </p>
                            <p className="mt-0.5 text-xs text-white/65">
                              {item.name} · {item.size} · {item.quantity}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {selectedEnquiry && (
                    <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-ember">
                            {selectedEnquiry.id} · Received {selectedEnquiry.createdAt}
                          </span>
                          <h3 className="mt-1 font-display text-lg font-bold text-white">
                            {selectedEnquiry.companyName}
                          </h3>
                          <p className="text-xs text-white/65">{selectedEnquiry.name}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(["New", "In Review", "Quoted"] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => void updateEnquiryStatus(selectedEnquiry.id, st)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                selectedEnquiry.status === st
                                  ? "bg-brand-red text-white"
                                  : "border border-white/15 bg-white/[0.04] text-white/65 hover:text-white"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                          <button
                            type="button"
                            aria-label={`Delete enquiry ${selectedEnquiry.id}`}
                            onClick={() => void deleteEnquiry(selectedEnquiry.id)}
                            className="grid size-7 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-white/60 transition hover:border-brand-red hover:bg-brand-red/20 hover:text-white"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                          <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-white/45">
                            <Layers3 className="size-3" /> Product
                          </span>
                          <p className="mt-1 text-xs font-bold text-white">
                            {selectedEnquiry.product}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                          <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-white/45">
                            <Ruler className="size-3" /> Size
                          </span>
                          <p className="mt-1 text-xs font-bold text-white">
                            {selectedEnquiry.size}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                          <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-white/45">
                            <Building2 className="size-3" /> Qty
                          </span>
                          <p className="mt-1 text-xs font-bold text-white">
                            {selectedEnquiry.quantity}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                          Requirement Notes
                        </p>
                        <p className="mt-1.5 text-xs leading-6 text-white/85">
                          {selectedEnquiry.message}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <Button asChild variant="corporate" size="sm">
                          <a
                            href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(
                              `Re: ${selectedEnquiry.product} enquiry (${selectedEnquiry.id}) — ${company.name}`,
                            )}`}
                          >
                            <Mail className="size-3.5" /> Reply via Email
                          </a>
                        </Button>
                        {selectedEnquiry.phone && (
                          <Button asChild variant="hero" size="sm">
                            <a href={`tel:${selectedEnquiry.phone.replace(/\s+/g, "")}`}>
                              <Phone className="size-3.5" /> {selectedEnquiry.phone}
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
