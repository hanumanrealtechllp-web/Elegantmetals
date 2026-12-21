import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight, ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { company } from "@/data/products";
import { resolveImage } from "@/data/images";
import { useSiteContent } from "@/data/site-content";
import { Button } from "@/components/ui/button";
import { CardFireOverlay, darkSteelCardClass } from "@/components/SiteParts";
import { spotlight, useScrollState } from "@/components/motion";

const pageLinks = [
  { label: "Home", to: "/" as const },
  { label: "About", to: "/about" as const },
  { label: "Infrastructure", to: "/infrastructure" as const },
  { label: "Quality", to: "/quality" as const },
  { label: "Contact", to: "/contact" as const },
];

function isActivePath(pathname: string, to: string) {
  return to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
}

export function BrandMark({ tone: _tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <span className="group/logo inline-flex items-center select-none">
      <img
        src="/assets/elegant-logo.png"
        alt="Elegant Metals and Minerals"
        className="h-7 w-auto object-contain transition-transform duration-300 group-hover/logo:scale-[1.03] sm:h-9"
      />
    </span>
  );
}

function ProductsMegaMenu({ solid, active }: { solid: boolean; active: boolean }) {
  const { products } = useSiteContent();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!wrapperRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <Link
        to="/products"
        aria-haspopup="true"
        aria-expanded={open}
        className={navItemClass(solid, active)}
      >
        Products
        <ChevronDown
          className={`size-3.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </Link>

      <div
        className={`absolute left-1/2 top-full w-[min(1120px,94vw)] -translate-x-1/2 pt-5 transition-all duration-300 ease-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="relative grid grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,0.95fr)] gap-3 overflow-hidden rounded-[1.75rem] border border-white/15 bg-black/95 p-3 text-white shadow-[0_40px_90px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          <span className="pointer-events-none absolute inset-x-12 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-80" />
          {products.map((product, index) => (
            <Link
              key={product.slug}
              to="/products/$productSlug"
              params={{ productSlug: product.slug }}
              onPointerMove={spotlight}
              className={`${darkSteelCardClass} flex flex-col p-2`}
            >
              <CardFireOverlay />
              <span className="relative z-10 block aspect-[16/10] overflow-hidden rounded-xl bg-ink">
                <img
                  src={resolveImage(product.image)}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-bold tabular-nums text-white backdrop-blur-md">
                  0{index + 1}
                </span>
              </span>
              <span className="relative z-10 mt-3 flex items-center justify-between gap-2 px-1.5">
                <span
                  className="text-sm uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember"
                  style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
                >
                  {product.heading}
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-white/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-ember" />
              </span>
              <span className="relative z-10 mt-1 block px-1.5 pb-1 text-[11px] leading-5 text-white/65">
                {product.sizes.join(" · ")}
              </span>
            </Link>
          ))}
          <div
            onPointerMove={spotlight}
            className={`${darkSteelCardClass} flex flex-col justify-between p-5`}
          >
            <CardFireOverlay />
            <div className="relative z-10">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-red">
                <span className="size-1.5 rounded-full bg-brand-red" />
                Catalogue
              </p>
              <p
                className="mt-2 text-base uppercase leading-snug tracking-tight text-white"
                style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
              >
                Need a specific dimension?
              </p>
              <p className="mt-2 text-xs leading-5 text-white/65">
                Share your size and quantity — our team will get back to you.
              </p>
            </div>
            <div className="relative z-10 mt-5 grid gap-2">
              <Button asChild variant="corporate" size="sm">
                <Link to="/contact">
                  Enquire now <ArrowUpRight />
                </Link>
              </Button>
              <Link
                to="/products"
                className="link-underline w-fit text-xs font-semibold text-white/80 hover:text-white"
              >
                View all products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function navItemClass(_solid: boolean, active: boolean) {
  const base =
    "relative flex items-center gap-1 whitespace-nowrap py-1.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors duration-200";
  if (active) {
    return `${base} text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-brand-red`;
  }
  return `${base} text-white/85 hover:text-white`;
}

const navEmberSparks = [
  { left: "18%", sx: "-18px", sy: "42px", sd: "1.6s", sdel: "0s", size: "size-[3px]" },
  { left: "23%", sx: "-10px", sy: "58px", sd: "2.1s", sdel: "0.35s", size: "size-[2.5px]" },
  { left: "28%", sx: "-22px", sy: "48px", sd: "1.8s", sdel: "0.7s", size: "size-[3.5px]" },
  { left: "32%", sx: "8px", sy: "66px", sd: "2.3s", sdel: "0.15s", size: "size-[2.5px]" },
  { left: "37%", sx: "-14px", sy: "52px", sd: "1.5s", sdel: "0.95s", size: "size-[3px]" },
  { left: "41%", sx: "-6px", sy: "74px", sd: "2.0s", sdel: "0.45s", size: "size-[4px]" },
  { left: "45%", sx: "14px", sy: "46px", sd: "1.7s", sdel: "0.1s", size: "size-[3px]" },
  { left: "49%", sx: "-16px", sy: "68px", sd: "2.2s", sdel: "0.6s", size: "size-[3.5px]" },
  { left: "52%", sx: "6px", sy: "56px", sd: "1.65s", sdel: "1.1s", size: "size-[2.5px]" },
  { left: "55%", sx: "-12px", sy: "76px", sd: "2.4s", sdel: "0.25s", size: "size-[3.5px]" },
  { left: "59%", sx: "18px", sy: "50px", sd: "1.85s", sdel: "0.8s", size: "size-[3px]" },
  { left: "63%", sx: "-8px", sy: "64px", sd: "2.05s", sdel: "0.5s", size: "size-[4px]" },
  { left: "67%", sx: "12px", sy: "44px", sd: "1.55s", sdel: "1.2s", size: "size-[2.5px]" },
  { left: "71%", sx: "-20px", sy: "60px", sd: "2.15s", sdel: "0.3s", size: "size-[3px]" },
  { left: "75%", sx: "16px", sy: "54px", sd: "1.75s", sdel: "0.9s", size: "size-[3.5px]" },
  { left: "80%", sx: "-10px", sy: "40px", sd: "1.9s", sdel: "0.65s", size: "size-[2.5px]" },
];

export function SiteHeader() {
  const { pathname } = useLocation();
  const { scrolled, progress } = useScrollState(24);
  const [menuOpen, setMenuOpen] = useState(false);
  const solid = scrolled && !menuOpen;

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <a
        href="#main"
        className="sr-only left-4 top-4 z-[70] rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-lg focus:not-sr-only focus:fixed"
      >
        Skip to content
      </a>
      <header
        style={{ position: "fixed", top: 0, left: 0, right: 0 }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ease-out ${
          solid
            ? "border-b border-white/10 bg-black/95 text-white shadow-[0_12px_36px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md"
            : "bg-ink/85 text-white backdrop-blur-md lg:bg-gradient-to-b lg:from-ink/60 lg:to-transparent lg:backdrop-blur-none"
        }`}
      >
        <div
          className={`shell flex items-center justify-between gap-6 transition-[height] duration-500 lg:grid lg:grid-cols-[1fr_auto_1fr] ${
            solid ? "h-[60px] sm:h-[64px]" : "h-[68px] sm:h-[74px]"
          }`}
        >
          <Link
            to="/"
            aria-label={`${company.name} — Home`}
            className="relative z-10 shrink-0 justify-self-start rounded-xl"
          >
            <BrandMark tone="light" />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center justify-center gap-7 justify-self-center lg:flex xl:gap-9"
          >
            {pageLinks.slice(0, 2).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={navItemClass(solid, isActivePath(pathname, item.to))}
              >
                {item.label}
              </Link>
            ))}
            <ProductsMegaMenu solid={solid} active={isActivePath(pathname, "/products")} />
            {pageLinks.slice(2, 4).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={navItemClass(solid, isActivePath(pathname, item.to))}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="relative z-10 flex shrink-0 items-center gap-2 justify-self-end">
            <Button
              asChild
              variant="corporate"
              size="sm"
              className={`hidden h-9 px-4 text-xs font-bold uppercase tracking-[0.08em] lg:inline-flex ${
                isActivePath(pathname, "/contact") ? "ring-2 ring-white/50" : ""
              }`}
            >
              <Link to="/contact">
                Contact <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
            <a
              href={company.phoneHref}
              aria-label={`Call ${company.phone}`}
              className="grid size-9.5 place-items-center rounded-lg bg-brand-red text-white shadow-xs sm:hidden"
            >
              <Phone className="size-4" />
            </a>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="relative grid size-9.5 place-items-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25 lg:hidden"
            >
              <span className="relative block h-3 w-[18px]">
                <span
                  className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-300 ${
                    menuOpen ? "top-[5px] rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-0.5 rounded-full bg-current transition-all duration-300 ${
                    menuOpen ? "top-[5px] w-full -rotate-45" : "top-[10px] w-2/3"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Scrolled fire ember glow & falling sparks — moves with scroll progress */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-full h-24 overflow-x-clip transition-opacity duration-500 ${
            scrolled && !menuOpen ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            className="relative flex w-[360px] -translate-x-1/2 items-start justify-center will-change-[left] sm:w-[520px]"
            style={{ left: `${(progress * 100).toFixed(2)}%` }}
          >
            <span className="pointer-events-none absolute -top-2 h-10 w-full rounded-full bg-[radial-gradient(ellipse_at_top,rgba(255,95,20,0.62)_0%,rgba(220,38,38,0.24)_50%,transparent_78%)] blur-md" />
            <span className="-mt-px h-[2px] w-full bg-gradient-to-r from-transparent via-brand-ember to-transparent shadow-[0_0_16px_2px_rgba(255,90,20,0.9)]" />
            <span className="absolute -top-px h-[2px] w-2/5 bg-gradient-to-r from-transparent via-amber-100 to-transparent" />
            {navEmberSparks.map((spark, index) => (
              <span
                key={index}
                className={`ember-spark absolute top-0 ${spark.size} rounded-full bg-amber-300 shadow-[0_0_8px_2px_rgba(251,146,60,0.95)]`}
                style={
                  {
                    left: spark.left,
                    "--sx": spark.sx,
                    "--sy": spark.sy,
                    "--sd": spark.sd,
                    "--sdel": spark.sdel,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </header>

      {menuOpen && <MobileMenu pathname={pathname} onNavigate={() => setMenuOpen(false)} />}
    </>
  );
}

function MobileMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const { products } = useSiteContent();
  const items = [
    pageLinks[0]!,
    pageLinks[1]!,
    { label: "Products", to: "/products" as const },
    ...pageLinks.slice(2),
  ];
  return (
    <div
      id="mobile-menu"
      className="grain fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink-gradient pb-8 pt-24 text-white animate-in fade-in duration-300 lg:hidden"
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" />
      <nav aria-label="Mobile navigation" className="shell relative flex-1">
        <ul className="border-t border-white/10">
          {items.map((item, index) => {
            const active = isActivePath(pathname, item.to);
            return (
              <li
                key={item.to}
                className="menu-item-in border-b border-white/10"
                style={{ "--i": index } as CSSProperties}
              >
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className="group flex items-center justify-between py-4"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="w-6 text-xs font-semibold tabular-nums text-white/35">
                      0{index + 1}
                    </span>
                    <span
                      className={`font-display text-2xl font-bold leading-none tracking-tight sm:text-3xl ${
                        active ? "text-ember-gradient" : "text-white"
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRight className="size-5 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="menu-item-in mt-7" style={{ "--i": items.length } as CSSProperties}>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/45">
            Steel products
          </p>
          <div className="no-scrollbar -mx-[clamp(1.125rem,4.5vw,3.75rem)] mt-3 flex snap-x gap-3 overflow-x-auto px-[clamp(1.125rem,4.5vw,3.75rem)]">
            {products.map((product) => (
              <Link
                key={product.slug}
                to="/products/$productSlug"
                params={{ productSlug: product.slug }}
                onClick={onNavigate}
                className="glass w-52 shrink-0 snap-start overflow-hidden rounded-2xl"
              >
                <img
                  src={resolveImage(product.image)}
                  alt=""
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <span className="block p-3">
                  <span className="block font-display text-sm font-bold">{product.heading}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-white/55">
                    {product.sizes.join(" · ")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div
        className="shell menu-item-in relative mt-8 grid gap-3"
        style={{ "--i": items.length + 1 } as CSSProperties}
      >
        <div className="grid grid-cols-2 gap-3">
          <Button asChild variant="corporate" className="h-12">
            <Link to="/contact" onClick={onNavigate}>
              Enquire now <ArrowUpRight />
            </Link>
          </Button>
          <Button asChild variant="hero" className="h-12">
            <a href={company.phoneHref}>
              <Phone /> Call us
            </a>
          </Button>
        </div>
        <a
          href={`mailto:${company.email}`}
          className="flex items-center justify-center gap-2 pt-2 text-xs text-white/60"
        >
          <Mail className="size-3.5" />
          {company.email}
        </a>
      </div>
    </div>
  );
}

const socialLinks = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com",
    glowClass: "hover:drop-shadow-[0_0_12px_rgba(10,102,194,0.9)]",
    icon: (
      <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#0A66C2" />
        <g transform="translate(12 12) scale(0.82) translate(-12 -11.5)">
          <path
            fill="#FFFFFF"
            d="M7.52 9.54H4.97v8.22h2.55V9.54Zm-1.27-4.08a1.48 1.48 0 1 0 0 2.96 1.48 1.48 0 0 0 0-2.96ZM19.03 13.06c0-2.46-1.31-3.61-3.06-3.61-1.41 0-2.04.78-2.4 1.32V9.54h-2.54c.03.72 0 8.22 0 8.22h2.54v-4.59c0-.25.02-.49.09-.67.2-.49.65-1 1.41-1 .99 0 1.39.75 1.39 1.86v4.4h2.57v-4.7Z"
          />
        </g>
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com",
    glowClass: "hover:drop-shadow-[0_0_12px_rgba(255,0,0,0.9)]",
    icon: (
      <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#FF0000" />
        <path fill="#FFFFFF" d="M9.6 15.8V8.2L16.4 12l-6.8 3.8Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com",
    glowClass: "hover:drop-shadow-[0_0_12px_rgba(221,42,123,0.9)]",
    icon: (
      <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true">
        <defs>
          <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#FDF497" />
            <stop offset="5%" stopColor="#FDF497" />
            <stop offset="45%" stopColor="#FD5949" />
            <stop offset="60%" stopColor="#D6249F" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <circle cx="12" cy="12" r="12" fill="url(#ig-grad)" />
        <g transform="translate(12 12) scale(0.84) translate(-12 -12)">
          <rect
            x="4.8"
            y="4.8"
            width="14.4"
            height="14.4"
            rx="4.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="3.4" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="16.1" cy="7.9" r="1.05" fill="#FFFFFF" />
        </g>
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com",
    glowClass: "hover:drop-shadow-[0_0_12px_rgba(24,119,242,0.9)]",
    icon: (
      <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#1877F2" />
        <path
          fill="#FFFFFF"
          d="M15.65 15.14l.52-3.38h-3.24V9.57c0-.93.45-1.83 1.91-1.83h1.48V4.86s-1.34-.23-2.62-.23c-2.68 0-4.43 1.62-4.43 4.56v2.57H6.31v3.38h2.96v8.18a11.77 11.77 0 0 0 3.66 0v-8.18h2.72Z"
        />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    glowClass: "hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.85)]",
    icon: (
      <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="11.5"
          fill="#0B0D14"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
        <g transform="translate(12 12) scale(0.56) translate(-12 -12)">
          <path
            fill="#FFFFFF"
            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
          />
        </g>
      </svg>
    ),
  },
];

export function SiteFooter() {
  const { products } = useSiteContent();
  const year = new Date().getFullYear();
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, active: false });
  const footerRef = useRef<HTMLElement>(null);
  const touchFadeRef = useRef<number | undefined>(undefined);

  const updateSpotlight = (clientX: number) => {
    if (!footerRef.current) return;
    if (touchFadeRef.current !== undefined) {
      window.clearTimeout(touchFadeRef.current);
      touchFadeRef.current = undefined;
    }
    const rect = footerRef.current.getBoundingClientRect();
    setSpotlightPos({
      x: clientX - rect.left,
      active: true,
    });
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (touch) updateSpotlight(touch.clientX);
  };

  const handleTouchEnd = () => {
    if (touchFadeRef.current !== undefined) window.clearTimeout(touchFadeRef.current);
    touchFadeRef.current = window.setTimeout(() => {
      setSpotlightPos((prev) => ({ ...prev, active: false }));
    }, 1200);
  };

  return (
    <footer
      ref={footerRef}
      onPointerDown={(event) => updateSpotlight(event.clientX)}
      onPointerMove={(event) => updateSpotlight(event.clientX)}
      onPointerLeave={() => setSpotlightPos((prev) => ({ ...prev, active: false }))}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className="grain relative isolate overflow-hidden bg-ink text-white"
    >
      <div className="pointer-events-none absolute -left-40 top-0 -z-10 size-[520px] rounded-full bg-brand-purple/30 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 bottom-20 -z-10 size-[420px] rounded-full bg-brand-red/15 blur-[140px]" />

      <div className="shell grid gap-6 py-6 sm:py-7 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.2fr] lg:gap-8">
        <div className="max-w-sm" data-reveal="">
          <Link to="/" aria-label={`${company.name} — Home`} className="inline-flex rounded-xl">
            <BrandMark />
          </Link>
          <p className="mt-2.5 text-xs leading-5 text-white/60 sm:text-sm sm:leading-6">
            Billets, blooms and round bars in a range of dimensions — supplied from Visakhapatnam
            for diverse industrial requirements.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {products.map((product) => (
              <span
                key={product.slug}
                className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-white/70"
              >
                {product.title}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3.5">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
                title={social.name}
                className={`inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:scale-110 ${social.glowClass}`}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <FooterColumn title="Company" index={1}>
          {pageLinks.map((item) => (
            <FooterLink key={item.to} to={item.to}>
              {item.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Products" index={2}>
          {products.map((product) => (
            <Link
              key={product.slug}
              to="/products/$productSlug"
              params={{ productSlug: product.slug }}
              className="group/flink inline-flex w-fit items-center gap-2 text-sm text-white/65 transition-all duration-200 hover:translate-x-1 hover:text-white"
            >
              <span className="size-1 rounded-full bg-white/25 transition-colors group-hover/flink:bg-brand-red" />
              {product.heading}
            </Link>
          ))}
          <FooterLink to="/products">All products</FooterLink>
        </FooterColumn>

        <FooterColumn title="Reach us" index={3}>
          <a
            href={company.directions}
            target="_blank"
            rel="noreferrer"
            className="group/contact flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs leading-5 text-white/70 transition-colors hover:border-brand-red/40 hover:bg-white/[0.06] hover:text-white"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-red/15 text-brand-ember transition-colors group-hover/contact:bg-brand-red group-hover/contact:text-white">
              <MapPin className="size-3.5" />
            </span>
            <span>{company.address}</span>
          </a>
          <a
            href={`mailto:${company.email}`}
            className="group/contact flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/70 transition-colors hover:border-brand-red/40 hover:bg-white/[0.06] hover:text-white"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-red/15 text-brand-ember transition-colors group-hover/contact:bg-brand-red group-hover/contact:text-white">
              <Mail className="size-3.5" />
            </span>
            <span className="break-all font-medium">{company.email}</span>
          </a>
          <a
            href={company.phoneHref}
            className="group/contact flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-display text-sm font-bold text-white transition-colors hover:border-brand-red/40 hover:bg-white/[0.08] hover:text-brand-ember"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-ember to-brand-red text-white">
              <Phone className="size-3.5" />
            </span>
            <span className="tabular-nums">{company.phone}</span>
          </a>
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-1.5 py-2.5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {company.name}. All rights reserved.
          </p>
          <p>{company.city}, India</p>
        </div>
      </div>

      <FooterWatermark x={spotlightPos.x} active={spotlightPos.active} />
    </footer>
  );
}

function FooterWatermark({ x, active }: { x: number; active: boolean }) {
  return (
    <div aria-hidden="true" className="relative w-full overflow-hidden pt-1 select-none">
      <p
        className="-mb-[0.16em] w-full text-center text-[clamp(2rem,9.6vw,11rem)] uppercase leading-[0.82] tracking-tight whitespace-nowrap"
        style={{
          fontFamily: "'Archivo Black', sans-serif",
          fontWeight: 400,
          backgroundImage: active
            ? `radial-gradient(320px 220px at ${x}px 50%, rgba(255, 255, 255, 0.82) 0%, rgba(251, 146, 60, 0.45) 38%, rgba(255, 255, 255, 0.06) 74%)`
            : "linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        ELEGANT METALS
      </p>
    </div>
  );
}

function FooterColumn({
  title,
  index,
  children,
}: {
  title: string;
  index: number;
  children: ReactNode;
}) {
  return (
    <div data-reveal="" style={{ "--d": `${index * 90}ms` } as CSSProperties}>
      <p className="mb-3 flex items-center gap-2 border-b border-white/10 pb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-white/75">
        <span className="size-1.5 rounded-full bg-brand-red" />
        {title}
      </p>
      <div className="grid gap-2">{children}</div>
    </div>
  );
}

function FooterLink({
  to,
  children,
}: {
  to: "/" | "/about" | "/products" | "/infrastructure" | "/quality" | "/contact";
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="group/flink inline-flex w-fit items-center gap-2 text-sm text-white/65 transition-all duration-200 hover:translate-x-1 hover:text-white"
    >
      <span className="size-1 rounded-full bg-white/25 transition-colors group-hover/flink:bg-brand-red" />
      {children}
    </Link>
  );
}

function FloatingActions() {
  const { progress } = useScrollState();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const body = document.body;
      const y = window.scrollY || window.pageYOffset || doc?.scrollTop || body?.scrollTop || 0;
      setVisible(y > 500);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll);
    };
  }, []);

  const circumference = 2 * Math.PI * 21;

  return (
    <div
      style={{ position: "fixed" }}
      className={`fixed bottom-5 right-4 z-40 flex items-center transition-all duration-300 sm:bottom-6 sm:right-6 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="group relative grid size-11 place-items-center rounded-full bg-ink text-white shadow-[0_10px_25px_-5px] shadow-ink/50 transition-transform hover:-translate-y-0.5 active:scale-95 sm:size-12"
      >
        <svg
          className="absolute inset-0 size-full -rotate-90"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r="21"
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="2"
          />
          <circle
            cx="24"
            cy="24"
            r="21"
            fill="none"
            stroke="url(#progress-gradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
          />
          <defs>
            <linearGradient id="progress-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>
        </svg>
        <ArrowUp className="relative size-4 transition-transform group-hover:-translate-y-0.5" />
      </button>
    </div>
  );
}

/** Shared page frame: fixed header, main landmark, footer and floating actions. */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div id="top" className="relative">
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <FloatingActions />
    </div>
  );
}
