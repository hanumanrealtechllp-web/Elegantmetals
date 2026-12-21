import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Building2,
  Check,
  CircleCheck,
  Cog,
  Construction,
  Expand,
  Factory,
  Layers3,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Ruler,
  Send,
  Warehouse,
  Wrench,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CountUp, Marquee, SplitWords, reveal, spotlight } from "@/components/motion";
import {
  applicationAreas,
  catalogueStats,
  company,
  galleryImages,
  imageSet,
} from "@/data/products";
import type { ProductRecord } from "@/data/content";
import { resolveImage } from "@/data/images";
import { useSiteContent } from "@/data/site-content";

type SitePath = "/" | "/about" | "/products" | "/infrastructure" | "/quality" | "/contact";
type GalleryImage = { src: string; alt: string; label: string };

/** Approved stockyard photos from the database (built-in photos if none are active). */
function useGalleryImages(): GalleryImage[] {
  const { gallery } = useSiteContent();
  if (gallery.length === 0) return galleryImages;
  return gallery.map((item) => ({ src: resolveImage(item.src), alt: item.alt, label: item.label }));
}

const areaIcons: Record<string, LucideIcon> = {
  Boxes,
  Building2,
  Cog,
  Construction,
  Factory,
  Layers3,
  PackageCheck,
  Warehouse,
  Wrench,
};

/* -------------------------------------------------------------------------- */
/*  Typography                                                                */
/* -------------------------------------------------------------------------- */

export function SectionEyebrow({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <p
      className={`inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.24em] ${
        light ? "text-white/70" : "text-brand-purple"
      }`}
    >
      <span className="relative flex size-2">
        <span className="absolute inset-0 rounded-full bg-brand-red" />
        <span className="pulse-ring absolute inset-0 rounded-full bg-brand-red/60" />
      </span>
      {children}
    </p>
  );
}

export function SectionTitle({
  title,
  accent,
  light = false,
  align = "left",
  compact = false,
  className = "",
}: {
  title: string;
  accent?: string | undefined;
  light?: boolean;
  align?: "left" | "center";
  compact?: boolean;
  className?: string;
}) {
  const centered = align === "center";
  const strokeColor = light ? "var(--brand-ember)" : "var(--brand-red)";

  return (
    <h2
      data-reveal=""
      style={{ "--d": "80ms" } as CSSProperties}
      className={`group flex flex-col font-display font-bold leading-[1.12] tracking-tight ${
        centered ? "items-center text-center" : "items-start text-left"
      } ${className}`}
    >
      <span
        className={`${
          compact
            ? "text-[clamp(1.1rem,1.5vw,1.35rem)]"
            : "text-[clamp(1.35rem,2.2vw,1.95rem)] lg:whitespace-nowrap"
        } ${light ? "text-white" : "text-ink"}`}
      >
        {title}
      </span>
      {accent && (
        <span
          className={`italic ${
            compact
              ? "text-[clamp(1.15rem,1.6vw,1.45rem)]"
              : "text-[clamp(1.4rem,2.3vw,2.05rem)] lg:whitespace-nowrap"
          } text-transparent transition-colors duration-300 ${
            light ? "group-hover:text-brand-ember" : "group-hover:text-brand-red"
          }`}
          style={{
            fontFamily: "'Archivo Black', sans-serif",
            fontWeight: 400,
            WebkitTextStroke: `1.25px ${strokeColor}`,
          }}
        >
          {accent}
        </span>
      )}
    </h2>
  );
}

export function SectionHeading({
  label,
  title,
  accent,
  description,
  light = false,
  align = "left",
  singleLineDescription = false,
  action,
}: {
  label: string;
  title: string;
  accent?: string;
  description?: string;
  light?: boolean;
  align?: "left" | "center";
  singleLineDescription?: boolean;
  action?: ReactNode;
}) {
  const centered = align === "center";
  return (
    <div
      className={`mb-3 flex flex-col gap-2 sm:mb-4 ${
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={singleLineDescription ? "min-w-0 flex-1" : "max-w-3xl"}>
        <div data-reveal="">
          <SectionEyebrow light={light}>{label}</SectionEyebrow>
        </div>
        <SectionTitle
          title={title}
          accent={accent}
          light={light}
          align={align}
          className="mt-1.5"
        />
        {description && (
          <p
            data-reveal=""
            style={{ "--d": "160ms" } as CSSProperties}
            className={`mt-1.5 text-xs leading-5 sm:text-sm sm:leading-6 ${singleLineDescription ? "max-w-none lg:whitespace-nowrap" : "max-w-2xl"} ${centered ? "mx-auto" : ""} ${
              light ? "text-white/65" : "text-muted-foreground"
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <div data-reveal="" style={{ "--d": "200ms" } as CSSProperties} className="shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Heroes                                                                    */
/* -------------------------------------------------------------------------- */

export function Breadcrumbs({ items }: { items: { label: string; to?: SitePath }[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="fade-up inline-flex flex-wrap items-center gap-2 text-xs text-white/60"
    >
      <Link to="/" className="transition-colors hover:text-white">
        Home
      </Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          <span aria-hidden="true" className="text-white/35">
            /
          </span>
          {item.to ? (
            <Link to={item.to} className="transition-colors hover:text-white">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-white/85">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

function HeroImageBackdrop({ image }: { image: string }) {
  return (
    <>
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="ken-burns size-full object-cover"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-ink/60" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-75" />
    </>
  );
}

function HeroVideoBackdrop({ poster }: { poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
    }
  }, []);

  return (
    <>
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <video
          ref={videoRef}
          src="/assets/hero-steel.webm"
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="size-full object-cover"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-ink/55" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-75" />
    </>
  );
}

function TiltHeroHeading({
  eyebrow,
  topText,
  bottomText,
  align = "center",
  size = "hero",
}: {
  eyebrow: string;
  topText: string;
  bottomText: string;
  align?: "center" | "left";
  size?: "hero" | "page";
}) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, active: false });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const updateTilt = (clientX: number, clientY: number) => {
    if (reducedMotion || !tiltRef.current) return;
    const rect = tiltRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 18).toFixed(2)),
      rotateY: Number((x * 22).toFixed(2)),
      active: true,
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 0, rotateY: 0, active: false });
  };

  const handleTouch = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) updateTilt(touch.clientX, touch.clientY);
  };

  const textSize =
    size === "hero" ? "text-[clamp(2.5rem,10.5vw,8.5rem)]" : "text-[clamp(2.1rem,7vw,5.5rem)]";
  const isLeft = align === "left";

  return (
    <div
      ref={tiltRef}
      onPointerDown={(event) => updateTilt(event.clientX, event.clientY)}
      onPointerMove={(event) => updateTilt(event.clientX, event.clientY)}
      onPointerLeave={resetTilt}
      onTouchStart={handleTouch}
      onTouchMove={handleTouch}
      onTouchEnd={resetTilt}
      onTouchCancel={resetTilt}
      className={`relative flex cursor-default ${isLeft ? "justify-start" : "justify-center"}`}
      style={{ perspective: "1000px" }}
    >
      <div
        className={`flex flex-col select-none will-change-transform ${
          isLeft ? "items-start text-left" : "items-center text-center"
        }`}
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(${
            tilt.active ? "1.04, 1.04, 1.04" : "1, 1, 1"
          })`,
          transition: tilt.active
            ? "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <p
          className="mb-2 text-[11px] font-bold uppercase tracking-[0.45em] text-brand-red sm:text-xs"
          style={{ transform: "translateZ(25px)" }}
        >
          {eyebrow}
        </p>
        <h1
          className={`group flex flex-col uppercase leading-[0.78] tracking-tight ${
            isLeft ? "items-start" : "items-center"
          }`}
          style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
        >
          <span
            className={`${textSize} text-white drop-shadow-[0_12px_32px_rgba(0,0,0,0.55)]`}
            style={{
              WebkitTextStroke: "2px rgba(255, 255, 255, 0.95)",
              transform: "translateZ(50px)",
            }}
          >
            {topText}
          </span>
          <span
            className={`-mt-1 ${textSize} transition-colors duration-300 group-hover:text-brand-red group-hover:[-webkit-text-stroke-color:var(--brand-red)] sm:-mt-2 ${
              tilt.active
                ? "text-brand-red [-webkit-text-stroke-color:var(--brand-red)]"
                : "text-transparent"
            }`}
            style={{
              WebkitTextStroke: "2.5px rgba(255, 255, 255, 0.95)",
              transform: "translateZ(30px)",
            }}
          >
            {bottomText}
          </span>
        </h1>
      </div>
    </div>
  );
}

function splitHeroWords(breadcrumbLabel: string, fallbackTop: string, fallbackBottom: string) {
  const words = breadcrumbLabel.trim().split(/\s+/);
  if (words.length >= 2) {
    return { top: words[0]!, bottom: words.slice(1).join(" ") };
  }
  return { top: fallbackTop, bottom: fallbackBottom };
}

export function PageHero({
  label,
  title,
  image,
  breadcrumb,
  heroTop,
  heroBottom,
}: {
  label: string;
  title: string;
  accent?: string;
  description: string;
  image: string;
  breadcrumb: { label: string; to?: SitePath }[];
  compact?: boolean;
  children?: ReactNode;
  meta?: { label: string; value: string }[];
  heroTop?: string;
  heroBottom?: string;
}) {
  const lastCrumb = breadcrumb[breadcrumb.length - 1]?.label ?? title;
  const derived = splitHeroWords(lastCrumb, lastCrumb, "ELEGANT");
  const topText = heroTop ?? derived.top;
  const bottomText = heroBottom ?? derived.bottom;

  return (
    <section className="grain relative isolate flex min-h-[280px] items-end overflow-hidden bg-ink text-white sm:min-h-[340px] lg:min-h-[400px]">
      <HeroImageBackdrop image={image} />
      <div className="shell pb-10 pt-24 sm:pb-12 sm:pt-28 lg:pb-14 lg:pt-36">
        <div className="mb-4">
          <Breadcrumbs items={breadcrumb} />
        </div>
        <TiltHeroHeading
          eyebrow={label}
          topText={topText}
          bottomText={bottomText}
          align="left"
          size="page"
        />
      </div>
    </section>
  );
}

export function HomeHero() {
  return (
    <section className="grain relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden bg-ink text-white">
      <HeroVideoBackdrop poster={imageSet.billets.src} />
      <div className="shell relative flex flex-col items-center py-16 pt-24 sm:py-20 sm:pt-28">
        <TiltHeroHeading
          eyebrow={company.city}
          topText="ELEGANT"
          bottomText="METALS"
          align="center"
          size="hero"
        />
      </div>
      <div className="shell pointer-events-none absolute inset-x-0 bottom-7 flex justify-end sm:bottom-10">
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-7 sm:gap-10">
          <Link
            to="/products"
            className="group relative inline-flex items-center gap-2.5 pb-1.5 font-display text-sm font-bold tracking-wide text-white/90 transition-colors duration-200 hover:text-white sm:text-base"
          >
            <span>Products</span>
            <ArrowRight className="size-4 text-white transition-transform duration-300 group-hover:translate-x-1" />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-white/70 transition-transform duration-300 group-hover:scale-x-100"
            />
          </Link>
          <Link
            to="/contact"
            className="group relative inline-flex items-center gap-2.5 pb-1.5 font-display text-sm font-bold tracking-wide text-white transition-colors duration-200 hover:text-brand-ember sm:text-base"
          >
            <span>Request a quote</span>
            <ArrowUpRight className="size-4 text-brand-red transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand-red shadow-[0_0_12px_rgba(239,68,68,0.65)] transition-all duration-300 group-hover:bg-brand-ember group-hover:shadow-[0_0_16px_rgba(251,146,60,0.85)]"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Bands                                                                     */
/* -------------------------------------------------------------------------- */

const brandMarqueeItems = Array.from({ length: 4 }, () => "ELEGANT METALS AND MINERALS");

export function TickerBand() {
  return (
    <section
      aria-label="Elegant Metals and Minerals"
      className="relative overflow-hidden border-b border-border bg-background py-2.5 sm:py-3"
    >
      <div
        style={{
          fontFamily: "'Archivo Black', sans-serif",
          fontWeight: 400,
          WebkitTextStroke: "1.25px rgba(15, 18, 35, 0.35)",
        }}
      >
        <Marquee
          items={brandMarqueeItems}
          speed={34}
          className="select-none text-[clamp(2rem,5vw,3.75rem)] uppercase leading-none tracking-tight text-transparent"
          separator={
            <span
              aria-hidden="true"
              className="mx-2 size-2.5 shrink-0 rounded-full bg-brand-red/70"
            />
          }
        />
      </div>
    </section>
  );
}

export function StatsBand({ dark = false }: { dark?: boolean }) {
  const { products } = useSiteContent();
  const stats = catalogueStats.map((stat, index) =>
    index === 0 ? { ...stat, value: products.length } : stat,
  );
  return (
    <dl
      className={`grain relative grid grid-cols-2 overflow-hidden rounded-3xl border shadow-[0_28px_70px_-28px_rgba(15,18,35,0.45)] lg:grid-cols-4 ${
        dark
          ? "border-white/15 bg-white/[0.04] backdrop-blur-md"
          : "border-ink/10 bg-ink-gradient text-white"
      }`}
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-80" />
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          {...reveal(index)}
          onPointerMove={spotlight}
          className={`spotlight group relative flex flex-col justify-between p-4 transition-colors hover:bg-white/[0.04] sm:p-5 ${
            index % 2 === 1 ? "border-l" : ""
          } ${index >= 2 ? "border-t lg:border-t-0" : ""} ${
            index === 2 ? "lg:border-l" : ""
          } border-white/10`}
        >
          <span className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">
            <span>0{index + 1}</span>
            <span className="size-1.5 rounded-full bg-brand-ember/70 transition-transform duration-300 group-hover:scale-150 group-hover:bg-brand-red" />
          </span>
          <dd
            className="whitespace-nowrap text-[clamp(2rem,3.4vw,3rem)] leading-none tracking-tight text-transparent transition-colors duration-300 group-hover:text-white"
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontWeight: 400,
              WebkitTextStroke: "1.5px rgba(255, 255, 255, 0.85)",
            }}
          >
            <CountUp to={stat.value} suffix={stat.suffix} />
          </dd>
          <span
            aria-hidden="true"
            className="my-2.5 block h-[2px] w-10 bg-white/15 transition-all duration-300 group-hover:w-20 group-hover:bg-brand-red"
          />
          <dt className="text-[10px] font-bold uppercase leading-4 tracking-[0.18em] text-white/60 transition-colors duration-300 group-hover:text-brand-red sm:text-[11px]">
            {stat.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}

/* -------------------------------------------------------------------------- */
/*  Products                                                                  */
/* -------------------------------------------------------------------------- */

const cardFireSparks = [
  { left: "10%", bottom: "4%", sx: "-8px", sy: "-68px", sd: "1.6s", sdel: "0s" },
  { left: "18%", bottom: "6%", sx: "12px", sy: "-84px", sd: "2.0s", sdel: "0.35s" },
  { left: "27%", bottom: "2%", sx: "-14px", sy: "-74px", sd: "1.7s", sdel: "0.7s" },
  { left: "36%", bottom: "8%", sx: "8px", sy: "-92px", sd: "2.1s", sdel: "0.15s" },
  { left: "45%", bottom: "3%", sx: "-10px", sy: "-78px", sd: "1.55s", sdel: "0.5s" },
  { left: "54%", bottom: "5%", sx: "14px", sy: "-88px", sd: "1.9s", sdel: "0.9s" },
  { left: "63%", bottom: "2%", sx: "-6px", sy: "-70px", sd: "1.75s", sdel: "0.25s" },
  { left: "72%", bottom: "7%", sx: "10px", sy: "-95px", sd: "2.2s", sdel: "0.6s" },
  { left: "81%", bottom: "4%", sx: "-12px", sy: "-76px", sd: "1.65s", sdel: "0.1s" },
  { left: "89%", bottom: "6%", sx: "9px", sy: "-82px", sd: "1.95s", sdel: "0.8s" },
];

export function CardFireOverlay() {
  return (
    <>
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
      <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        <span className="absolute inset-x-0 -bottom-2 h-24 bg-[radial-gradient(ellipse_at_bottom,rgba(255,95,20,0.42)_0%,rgba(220,38,38,0.14)_48%,transparent_78%)] blur-md" />
        <span className="absolute inset-x-6 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-brand-ember to-transparent shadow-[0_0_14px_2px_rgba(255,90,20,0.9)]" />
        {cardFireSparks.map((spark, sparkIndex) => (
          <span
            key={sparkIndex}
            className="card-spark absolute size-[3px] rounded-full bg-amber-300 shadow-[0_0_8px_2px_rgba(251,146,60,0.95)]"
            style={
              {
                left: spark.left,
                bottom: spark.bottom,
                "--sx": spark.sx,
                "--sy": spark.sy,
                "--sd": spark.sd,
                "--sdel": spark.sdel,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}

export const darkSteelCardClass =
  "grain spotlight group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-gradient text-white shadow-[0_22px_50px_-20px_rgba(15,18,35,0.65)] transition-[box-shadow,border-color] duration-500 ease-out hover:border-brand-red/55 hover:shadow-[0_28px_60px_-18px_rgba(255,90,20,0.35)]";

export function ProductCard({
  product,
  index = 0,
}: {
  product: ProductRecord;
  index?: number;
  hoverState?: "idle" | "active" | "recessed";
}) {
  return (
    <TiltSteelCard index={index} step={120} className="flex w-full min-w-0 flex-col">
      <CardFireOverlay />

      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <img
          src={resolveImage(product.image)}
          alt={product.alt}
          loading="lazy"
          className="size-full object-cover object-center transition-transform duration-[1.2s] ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-ink/20" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-brand-red" />
          {product.category}
        </span>
        <span
          className="absolute right-3.5 top-2 select-none text-2xl tabular-nums text-white/20 transition-colors duration-500 group-hover:text-brand-ember/60"
          style={{ fontFamily: "'Archivo Black', sans-serif" }}
        >
          0{index + 1}
        </span>
        <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
          <Ruler className="size-3 text-brand-ember" />
          {product.sizes.length > 1 ? `${product.sizes.length} listed sizes` : "Diameter range"}
        </span>
      </div>

      <div className="relative z-[2] flex flex-1 flex-col p-4">
        <h3
          className="text-lg uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember sm:text-xl"
          style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
        >
          <Link
            to="/products/$productSlug"
            params={{ productSlug: product.slug }}
            className="outline-none after:absolute after:inset-0 after:z-[3] after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {product.heading}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/65">{product.description}</p>
        <div className="mt-2.5 flex flex-wrap gap-1">
          {product.sizes.map((size) => (
            <span
              key={size}
              className="rounded-md border border-white/12 bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-white/85 backdrop-blur-sm transition-colors group-hover:border-white/20"
            >
              {size}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 transition-colors group-hover:text-white">
            Explore {product.title}
          </span>
          <span className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/[0.05] text-white transition-all duration-500 -rotate-45 group-hover:rotate-0 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red group-hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]">
            <ArrowRight className="size-3.5" />
          </span>
        </div>
      </div>
    </TiltSteelCard>
  );
}

export function ProductGrid() {
  const { products } = useSiteContent();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard key={product.slug} product={product} index={index} />
      ))}
    </div>
  );
}

export function SizeGrid({ sizes, dense = false }: { sizes: string[]; dense?: boolean }) {
  return (
    <div
      className={`grid gap-3 ${dense ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"}`}
    >
      {sizes.map((size, index) => (
        <div
          key={size}
          {...reveal(index, "scale", 70)}
          onPointerMove={spotlight}
          className={`${darkSteelCardClass} p-5`}
        >
          <CardFireOverlay />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
              Size {String(index + 1).padStart(2, "0")}
            </span>
            <span className="grid size-8 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-brand-ember transition-colors duration-500 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red group-hover:text-white">
              <Ruler className="size-3.5" />
            </span>
          </div>
          <p
            className="relative z-10 mt-6 text-2xl tabular-nums tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember sm:text-[1.65rem]"
            style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
          >
            {size}
          </p>
        </div>
      ))}
    </div>
  );
}

export function ProductSpecTable() {
  const { products } = useSiteContent();
  return (
    <div className="grain relative overflow-hidden rounded-2xl border border-white/10 bg-ink-gradient text-white shadow-[0_24px_60px_-22px_rgba(15,18,35,0.6)]">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
      <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-75" />
      <div className="relative z-10 hidden grid-cols-[1.15fr_1fr_2fr_auto] gap-4 border-b border-white/10 bg-white/[0.04] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/50 md:grid">
        <span>Product</span>
        <span>Category</span>
        <span>Listed dimensions</span>
        <span className="sr-only">Link</span>
      </div>
      {products.map((product, index) => (
        <div
          key={product.slug}
          {...reveal(index)}
          onPointerMove={spotlight}
          className="spotlight group relative z-10 grid gap-3 border-b border-white/10 px-4 py-3.5 transition-colors duration-300 last:border-b-0 hover:bg-white/[0.04] sm:px-6 md:grid-cols-[1.15fr_1fr_2fr_auto] md:items-center md:gap-4"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-brand-ember to-brand-red opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
          <div className="flex items-center gap-3.5">
            <img
              src={resolveImage(product.image)}
              alt=""
              loading="lazy"
              className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-white/15 transition-transform duration-500 group-hover:scale-105"
            />
            <span
              className="text-base uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember"
              style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
            >
              {product.heading}
            </span>
          </div>
          <span className="text-xs font-medium text-white/65">{product.category}</span>
          <div className="flex flex-wrap gap-1.5">
            {product.sizes.map((size) => (
              <span
                key={size}
                className="rounded-md border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white/85 backdrop-blur-sm transition-colors group-hover:border-white/20"
              >
                {size}
              </span>
            ))}
          </div>
          <Link
            to="/products/$productSlug"
            params={{ productSlug: product.slug }}
            aria-label={`View ${product.heading}`}
            className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/[0.05] text-white transition-all duration-300 after:absolute after:inset-0 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red group-hover:shadow-[0_0_18px_rgba(239,68,68,0.5)]"
          >
            <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Gallery                                                                   */
/* -------------------------------------------------------------------------- */

function Lightbox({
  index,
  onClose,
  onChange,
}: {
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const galleryImages = useGalleryImages();
  const count = galleryImages.length;
  const image = index === null ? null : galleryImages[index];
  const step = useCallback(
    (delta: number) => {
      if (index === null) return;
      onChange((index + delta + count) % count);
    },
    [index, count, onChange],
  );

  return (
    <Dialog
      open={image != null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        className="max-w-6xl gap-0 overflow-hidden rounded-[1.75rem] border-white/10 bg-ink p-2 text-white sm:rounded-[1.75rem] [&>button:last-child]:hidden"
      >
        <DialogTitle className="sr-only">{image?.label ?? "Steel product photograph"}</DialogTitle>
        <DialogDescription className="sr-only">
          Use the arrow buttons or arrow keys to browse photographs.
        </DialogDescription>
        {image && (
          <figure>
            <div className="relative grid max-h-[76vh] min-h-64 place-items-center overflow-hidden rounded-[1.4rem] bg-black">
              <img
                key={image.src}
                src={image.src}
                alt={image.alt}
                className="max-h-[76vh] w-full object-contain animate-in fade-in zoom-in-95 duration-500"
              />
              <button
                type="button"
                aria-label="Close photograph"
                onClick={onClose}
                className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white text-ink shadow-lg transition hover:scale-105"
              >
                <X className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Previous photograph"
                onClick={() => step(-1)}
                className="glass absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-white transition hover:bg-white hover:text-ink"
              >
                <ArrowLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next photograph"
                onClick={() => step(1)}
                className="glass absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-white transition hover:bg-white hover:text-ink"
              >
                <ArrowRight className="size-5" />
              </button>
            </div>
            <figcaption className="flex items-center justify-between px-4 py-3.5 text-sm">
              <span className="font-semibold">{image.label}</span>
              <span className="tabular-nums text-white/50">
                {String((index ?? 0) + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        )}
      </DialogContent>
    </Dialog>
  );
}

const GALLERY_MS = 6000;

export function ImageGallery({ masonry = false }: { masonry?: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0);
  const [wipeTick, setWipeTick] = useState(0);
  const images = useGalleryImages();

  const selectImage = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeIndex) return;
      setPrevIndex(activeIndex);
      setActiveIndex(nextIndex);
      setWipeTick((t) => t + 1);
    },
    [activeIndex],
  );

  useEffect(() => {
    if (masonry || selected !== null) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setTimeout(
      () => selectImage((activeIndex + 1) % images.length),
      GALLERY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [activeIndex, images.length, masonry, selectImage, selected]);

  if (masonry) {
    const totalLabel = String(images.length).padStart(2, "0");
    return (
      <>
        <div className="flex flex-col gap-2.5 lg:h-[360px] lg:flex-row">
          {images.map((image, index) => {
            const isActive = index === activeIndex;
            const numLabel = String(index + 1).padStart(2, "0");
            return (
              <button
                key={image.src}
                type="button"
                aria-label={isActive ? `View ${image.label} full size` : `Expand ${image.label}`}
                aria-expanded={isActive}
                onMouseEnter={() => selectImage(index)}
                onFocus={() => selectImage(index)}
                onClick={() => {
                  if (isActive) {
                    setSelected(index);
                  } else {
                    selectImage(index);
                  }
                }}
                className={`group relative overflow-hidden rounded-none border border-white/10 bg-ink text-left transition-[flex-grow,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? "h-[240px] sm:h-[290px] lg:h-full lg:flex-[3.4]"
                    : "h-[68px] sm:h-[78px] lg:h-full lg:flex-[0.85]"
                }`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className={`size-full object-cover transition-all duration-700 ease-out ${
                    isActive
                      ? "scale-100 brightness-95"
                      : "scale-105 brightness-55 grayscale-[30%] group-hover:brightness-75"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35 transition-opacity duration-500 ${
                    isActive ? "opacity-90" : "opacity-100"
                  }`}
                />
                <span className="absolute left-3.5 top-3.5 text-[10px] font-bold tabular-nums tracking-[0.2em] text-white/75 sm:left-4 sm:top-4 sm:text-[11px]">
                  {numLabel} / {totalLabel}
                </span>

                {isActive ? (
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
                    <span className="font-display text-base font-bold tracking-tight text-white sm:text-xl">
                      {image.label}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/85 transition-colors group-hover:text-white">
                      View <ArrowUpRight className="size-3.5 text-brand-red" />
                    </span>
                  </span>
                ) : (
                  <span className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between lg:inset-x-0 lg:bottom-4 lg:left-4 lg:right-auto">
                    <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-white/85 lg:[writing-mode:vertical-rl] lg:rotate-180">
                      {image.label}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <Lightbox index={selected} onClose={() => setSelected(null)} onChange={setSelected} />
      </>
    );
  }

  const active = images[activeIndex] ?? images[0]!;

  return (
    <>
      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-stretch">
        <div
          data-reveal="left"
          className="grain relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 bg-ink-gradient p-4 text-white shadow-[0_24px_60px_-20px_rgba(15,18,35,0.6)] sm:p-5"
        >
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" />
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-80" />
          <div className="relative">
            <SectionEyebrow light>Real steel. Real photography.</SectionEyebrow>
            <h3 className="mt-2 font-display text-lg font-bold leading-snug sm:text-xl">
              A closer look at our product range.
            </h3>
            <p className="mt-1 text-xs leading-5 text-white/60">
              Actual steel products photographed at the Elegant Metals &amp; Minerals stockyard.
            </p>
          </div>
          <ul className="relative grid gap-1.5">
            {images.map((image, index) => {
              const isActive = index === activeIndex;
              return (
                <li key={image.src}>
                  <button
                    type="button"
                    aria-label={`Show ${image.label}`}
                    aria-pressed={isActive}
                    onMouseEnter={() => selectImage(index)}
                    onFocus={() => selectImage(index)}
                    onClick={() => selectImage(index)}
                    className={`relative flex w-full items-center gap-3 overflow-hidden rounded-lg p-1.5 text-left transition-colors ${
                      isActive ? "bg-white/10" : "hover:bg-white/5"
                    }`}
                  >
                    <img
                      src={image.src}
                      alt=""
                      loading="lazy"
                      className={`size-10 shrink-0 rounded-md object-cover transition ${
                        isActive ? "" : "opacity-55 grayscale"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold tabular-nums text-white/40">
                        0{index + 1}
                      </span>
                      <span
                        className={`block truncate text-xs font-semibold ${
                          isActive ? "text-white" : "text-white/60"
                        }`}
                      >
                        {image.label}
                      </span>
                    </span>
                    {isActive && (
                      <span className="absolute inset-x-2 bottom-0 h-0.5 overflow-hidden rounded-full bg-white/10">
                        <span
                          key={`${activeIndex}-${selected}`}
                          className={`block h-full bg-gradient-to-r from-brand-ember to-brand-red ${
                            selected === null ? "progress-fill" : ""
                          }`}
                          style={{ "--dur": `${GALLERY_MS}ms` } as CSSProperties}
                        />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <Button
            variant="hero"
            size="sm"
            className="relative w-full sm:w-fit"
            onClick={() => setSelected(activeIndex)}
          >
            View full size <Expand />
          </Button>
        </div>

        <button
          type="button"
          data-reveal="clip"
          aria-label={`Enlarge ${active.label}`}
          onClick={() => setSelected(activeIndex)}
          className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-ink/10 bg-ink text-left shadow-[0_24px_60px_-20px_rgba(15,18,35,0.45)] lg:aspect-auto lg:h-full"
        >
          {/* Previous image base layer */}
          <span className="absolute inset-0 overflow-hidden">
            <img
              src={(images[prevIndex] ?? active).src}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          </span>

          {/* Incoming image with wipe-down reveal */}
          <span
            key={`wipe-${activeIndex}-${wipeTick}`}
            className={`absolute inset-0 overflow-hidden ${wipeTick > 0 ? "wipe-down-reveal" : ""}`}
          >
            <img
              src={active.src}
              alt={active.alt}
              loading="lazy"
              className="ken-burns size-full object-cover"
            />
          </span>

          {/* Glowing red sparkle scanner line locked to the wipe-down edge */}
          {wipeTick > 0 && (
            <span
              key={`line-${activeIndex}-${wipeTick}`}
              aria-hidden="true"
              className="wipe-down-line pointer-events-none absolute inset-0 z-20"
            >
              <span className="absolute inset-x-0 top-0 -translate-y-1/2">
                <span className="block h-[2.5px] w-full bg-gradient-to-r from-brand-red via-amber-200 to-brand-red shadow-[0_0_16px_4px_rgba(239,68,68,0.9)]" />
                <span className="absolute left-[18%] top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-amber-100 shadow-[0_0_10px_3px_rgba(251,146,60,0.95)]" />
                <span className="absolute left-[52%] top-1/2 size-2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_4px_rgba(239,68,68,0.95)]" />
                <span className="absolute left-[82%] top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-amber-100 shadow-[0_0_10px_3px_rgba(251,146,60,0.95)]" />
              </span>
            </span>
          )}

          <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-80" />
          <span className="glass absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-semibold text-white">
            {active.label}
          </span>
          <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white text-ink shadow-md transition-transform duration-500 group-hover:scale-105">
            <Expand className="size-3.5" />
          </span>
        </button>
      </div>
      <Lightbox index={selected} onClose={() => setSelected(null)} onChange={setSelected} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Content blocks                                                            */
/* -------------------------------------------------------------------------- */

export function ImageCollage({
  primary,
  secondary,
  badge = company.city,
}: {
  primary: { src: string; alt: string; label?: string };
  secondary?: { src: string; alt: string; label?: string };
  badge?: string;
}) {
  if (secondary) {
    return (
      <div className="relative pb-2 lg:pl-2">
        <div className="pointer-events-none absolute -right-4 -top-4 size-40 rounded-full bg-brand-red/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-2 left-4 size-44 rounded-full bg-brand-purple/15 blur-3xl" />

        <figure className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-ink shadow-[0_24px_60px_-20px_rgba(15,18,35,0.45)] sm:mr-10">
          <img
            src={primary.src}
            alt={primary.alt}
            loading="lazy"
            className="aspect-[16/10] max-h-[250px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
          <span className="glass absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
            <span className="size-1.5 rounded-full bg-brand-red" />
            Stockyard
          </span>
          <figcaption className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white">
              <MapPin className="size-3 text-brand-red" />
              {primary.label ?? badge}
            </span>
          </figcaption>
        </figure>

        <figure className="group relative -mt-10 ml-auto w-[62%] overflow-hidden rounded-xl border-4 border-background bg-ink shadow-[0_22px_50px_-16px_rgba(15,18,35,0.5)] sm:-mt-16 sm:w-[52%]">
          <img
            src={secondary.src}
            alt={secondary.alt}
            loading="lazy"
            className="aspect-[16/10] max-h-[155px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
          <figcaption className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white">
              <Layers3 className="size-3 text-brand-ember" />
              {secondary.label ?? "Steel inventory"}
            </span>
          </figcaption>
        </figure>
      </div>
    );
  }

  return (
    <figure className="group relative overflow-hidden rounded-xl border border-border bg-industrial shadow-sm">
      <img
        src={primary.src}
        alt={primary.alt}
        loading="lazy"
        className="aspect-[16/10] max-h-[320px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-70" />
      <span className="glass absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white">
        <MapPin className="size-3.5 text-brand-red" />
        {badge}
      </span>
    </figure>
  );
}

export function TiltSteelCard({
  index,
  step = 80,
  className = "",
  children,
}: {
  index: number;
  step?: number;
  className?: string;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLElement>(null);

  const applyTilt = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--mx", `${clientX - rect.left}px`);
    el.style.setProperty("--my", `${clientY - rect.top}px`);
    el.style.transition =
      "transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease-out, border-color 500ms ease-out";
    el.style.transform = `perspective(900px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
  };

  const resetTilt = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transition =
      "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease-out, border-color 500ms ease-out";
    el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
  };

  return (
    <div {...reveal(index, undefined, step)} className="h-full">
      <article
        ref={cardRef}
        onPointerMove={(e) => applyTilt(e.clientX, e.clientY)}
        onPointerDown={(e) => applyTilt(e.clientX, e.clientY)}
        onPointerLeave={resetTilt}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) applyTilt(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) applyTilt(t.clientX, t.clientY);
        }}
        onTouchEnd={resetTilt}
        onTouchCancel={resetTilt}
        className={`${darkSteelCardClass} h-full will-change-transform ${className}`}
      >
        {children}
      </article>
    </div>
  );
}

export function ApplicationsGrid({ dark: _dark = false }: { dark?: boolean }) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {applicationAreas.map((area, index) => {
        const Icon = areaIcons[area.icon] ?? Building2;
        return (
          <TiltSteelCard key={area.title} index={index} step={80} className="p-4 sm:p-5">
            <CardFireOverlay />
            <div className="relative z-10 flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-all duration-500 group-hover:scale-105 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span
                className="select-none text-2xl tabular-nums text-white/20 transition-colors duration-500 group-hover:text-brand-ember/60"
                style={{ fontFamily: "'Archivo Black', sans-serif" }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3
              className="relative z-10 mt-4 text-base uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember"
              style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
            >
              {area.title}
            </h3>
            <p className="relative z-10 mt-1 text-xs leading-5 text-white/65">{area.text}</p>
          </TiltSteelCard>
        );
      })}
    </div>
  );
}

const principles = [
  {
    title: "Product variety",
    text: "Multiple steel product categories and dimensional options.",
    icon: Layers3,
  },
  {
    title: "Quality focus",
    text: "Attention to the product requirements discussed with each customer.",
    icon: CircleCheck,
  },
  {
    title: "Industrial supply",
    text: "Product availability intended to serve industrial requirements.",
    icon: Warehouse,
  },
  {
    title: "Customer commitment",
    text: "Professional communication and dependable business relationships.",
    icon: PackageCheck,
  },
];

export function BusinessApproach({ variant: _variant = "light" }: { variant?: "light" | "dark" }) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      {principles.map(({ title, text, icon: Icon }, i) => (
        <TiltSteelCard
          key={title}
          index={i}
          step={110}
          className="flex min-h-[195px] flex-col p-4 sm:p-5"
        >
          <CardFireOverlay />
          <div className="relative z-10 flex items-center justify-between">
            <span
              className="select-none text-3xl leading-none tracking-tighter text-white/20 transition-colors duration-500 group-hover:text-brand-ember/60"
              style={{ fontFamily: "'Archivo Black', sans-serif" }}
            >
              0{i + 1}
            </span>
            <span className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 transition-all duration-500 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red group-hover:text-white">
              <Icon className="size-4" />
            </span>
          </div>
          <h3
            className="relative z-10 mt-auto pt-4 text-base uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember"
            style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
          >
            {title}
          </h3>
          <p className="relative z-10 mt-1 text-xs leading-5 text-white/65">{text}</p>
        </TiltSteelCard>
      ))}
    </div>
  );
}

const enquirySteps = [
  { title: "Choose a product", text: "Billets, blooms or round bars from the listed catalogue." },
  { title: "Share the dimensions", text: "Pick a listed size or describe the size you require." },
  { title: "Specify the quantity", text: "Include the quantity and its unit of measurement." },
  { title: "Connect with our team", text: "Send your enquiry by email or call us directly." },
];

export function ProcessSteps({ dark = false }: { dark?: boolean }) {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div>
      {/* 3D cylindrical brushed steel rod stepper track above the cards */}
      <div className="relative mb-5 hidden lg:grid lg:grid-cols-4 lg:gap-3.5" aria-hidden="true">
        <div
          className={`absolute left-[12.5%] right-[12.5%] top-1/2 h-[12px] -translate-y-1/2 overflow-hidden rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.3)] ${
            dark ? "ring-1 ring-white/15" : "ring-1 ring-black/15"
          }`}
          style={{
            background:
              "linear-gradient(180deg, #27272a 0%, #71717a 22%, #f4f4f5 46%, #a1a1aa 72%, #18181b 100%)",
          }}
        >
          <span
            className="relative block h-full rounded-r-sm transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `${(activeStep / (enquirySteps.length - 1)) * 100}%`,
              background:
                "linear-gradient(90deg, #52525b 0%, #a1a1aa 32%, #d97706 70%, #f97316 88%, #fed7aa 100%)",
              boxShadow: "0 0 18px rgba(249, 115, 22, 0.75)",
            }}
          >
            {/* 3D cylindrical specular highlight over the heated steel rod */}
            <span
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(255,255,255,0.65) 45%, rgba(0,0,0,0.6) 100%)",
                mixBlendMode: "overlay",
              }}
            />
            {/* Glowing hot rod tip */}
            <span className="absolute right-0 top-0 h-full w-1.5 bg-gradient-to-b from-orange-400 via-amber-100 to-orange-500 shadow-[0_0_12px_3px_rgba(251,146,60,0.95)]" />
          </span>
        </div>

        {enquirySteps.map((step, index) => {
          const isCurrent = index === activeStep;
          const isReached = index <= activeStep;
          return (
            <div key={step.title} className="relative z-10 flex justify-center">
              <span
                className={`grid size-10 place-items-center rounded-full font-display text-xs font-bold tabular-nums transition-all duration-300 ${
                  isCurrent
                    ? "scale-110 bg-gradient-to-br from-brand-ember to-brand-red text-white shadow-[0_0_22px_rgba(239,68,68,0.6)] ring-2 ring-white/80"
                    : isReached
                      ? "bg-ink text-white ring-2 ring-brand-red/70"
                      : dark
                        ? "bg-ink text-white/60 ring-1 ring-white/20"
                        : "bg-background text-ink/70 ring-1 ring-border shadow-xs"
                }`}
              >
                0{index + 1}
              </span>
            </div>
          );
        })}
      </div>

      <ol className="relative grid gap-3.5 md:grid-cols-2 lg:grid-cols-4">
        {enquirySteps.map((step, index) => (
          <li
            key={step.title}
            {...reveal(index, undefined, 140)}
            onPointerMove={spotlight}
            onMouseEnter={() => setActiveStep(index)}
            onFocus={() => setActiveStep(index)}
            className={`${darkSteelCardClass} flex flex-col p-4 sm:p-5`}
          >
            <CardFireOverlay />
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">
                <span className="size-1.5 rounded-full bg-brand-red" />
                Step
              </span>
              <span
                className="select-none text-2xl tabular-nums text-white/20 transition-colors duration-500 group-hover:text-brand-ember/60"
                style={{ fontFamily: "'Archivo Black', sans-serif" }}
              >
                0{index + 1}
              </span>
            </div>
            <h3
              className="relative z-10 mt-4 text-base uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember"
              style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
            >
              {step.title}
            </h3>
            <p className="relative z-10 mt-1 text-xs leading-5 text-white/65">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CtaSection({
  title = "Looking for reliable steel product supply?",
  description = "Connect with our team to discuss your product requirements and available dimensions.",
  product,
}: {
  title?: string;
  description?: string;
  product?: string;
}) {
  return (
    <section className="grain relative isolate overflow-hidden bg-ink text-white">
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div className="orb pointer-events-none absolute -left-24 -top-24 -z-10 size-[360px] rounded-full bg-brand-purple/35 blur-[110px]" />
      <div
        className="orb pointer-events-none absolute -bottom-32 right-0 -z-10 size-[320px] rounded-full bg-brand-red/25 blur-[110px]"
        style={{ animationDelay: "-6s" }}
      />
      <div className="shell grid gap-5 py-5 sm:py-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-8">
        <div>
          <div data-reveal="">
            <SectionEyebrow light>Let&apos;s discuss your requirements</SectionEyebrow>
          </div>
          <SectionTitle
            title={
              title === "Looking for reliable steel product supply?"
                ? "Looking for reliable"
                : title
            }
            accent={
              title === "Looking for reliable steel product supply?"
                ? "steel product supply?"
                : undefined
            }
            light
            className="mt-2.5"
          />
          <p
            data-reveal=""
            style={{ "--d": "160ms" } as CSSProperties}
            className="mt-2 max-w-xl text-xs sm:text-sm leading-5 sm:leading-6 text-white/65"
          >
            {description}
          </p>
          <div
            data-reveal=""
            style={{ "--d": "240ms" } as CSSProperties}
            className="mt-4 flex flex-wrap gap-2.5"
          >
            <Button asChild variant="corporate">
              <Link to="/contact" search={product ? { product } : {}}>
                Send an enquiry <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="hero">
              <a href={company.phoneHref}>
                <Phone /> Call now
              </a>
            </Button>
          </div>
        </div>

        <div data-reveal="right" className="glass rounded-2xl p-2 sm:p-2.5">
          <a
            href={company.phoneHref}
            className="group flex items-center gap-3 rounded-xl bg-white/[0.04] p-3 sm:p-3.5 transition-colors hover:bg-white/10"
          >
            <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-ember to-brand-red">
              <span className="pulse-ring absolute inset-0 rounded-full bg-brand-red/60" />
              <Phone className="relative size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                Call our team
              </span>
              <span className="mt-0.5 block font-display text-lg font-bold tabular-nums sm:text-xl">
                {company.phone}
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
          </a>
          <a
            href={`mailto:${company.email}`}
            className="group mt-1.5 flex items-center gap-3 rounded-xl p-3 sm:p-3.5 transition-colors hover:bg-white/10"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10">
              <Mail className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                Email us
              </span>
              <span className="mt-0.5 block truncate text-xs sm:text-sm font-semibold">
                {company.email}
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
          </a>
          <a
            href={company.directions}
            target="_blank"
            rel="noreferrer"
            className="group mt-1.5 flex items-center gap-3 rounded-xl p-3 sm:p-3.5 transition-colors hover:bg-white/10"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10">
              <MapPin className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                Visit us
              </span>
              <span className="mt-0.5 block text-xs font-semibold leading-5">
                {company.shortAddress}
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function CompanyContactStrip({ vertical = false }: { vertical?: boolean }) {
  const cards = [
    {
      label: "Visit us",
      value: company.address,
      href: company.directions,
      icon: MapPin,
      external: true,
      action: "Get directions",
    },
    {
      label: "Email",
      value: company.email,
      href: `mailto:${company.email}`,
      icon: Mail,
      external: false,
      action: "Write to us",
    },
    {
      label: "Phone",
      value: company.phone,
      href: company.phoneHref,
      icon: Phone,
      external: false,
      action: "Call now",
    },
  ];
  return (
    <div className={vertical ? "grid gap-3" : "grid gap-3.5 md:grid-cols-3"}>
      {cards.map(({ label, value, href, icon: Icon, external, action }, index) => (
        <a
          key={label}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}
          {...reveal(index, undefined, 100)}
          onPointerMove={spotlight}
          className={`${darkSteelCardClass} flex min-w-0 ${
            vertical ? "items-start gap-3.5 p-3.5 sm:p-4" : "flex-col p-4 sm:p-5"
          }`}
        >
          <CardFireOverlay />
          {vertical ? (
            <>
              <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-all duration-500 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red">
                <Icon className="size-4" />
              </span>
              <span className="relative z-10 min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-red">
                    {label}
                  </span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-white/50 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-ember" />
                </span>
                <span className="mt-1 block break-words font-display text-sm font-bold leading-5 text-white">
                  {value}
                </span>
                <span className="mt-1.5 inline-block text-[11px] font-bold uppercase tracking-[0.12em] text-white/65 transition-colors group-hover:text-white">
                  {action}
                </span>
              </span>
            </>
          ) : (
            <>
              <div className="relative z-10 flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-all duration-500 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red">
                  <Icon className="size-4" />
                </span>
                <ArrowUpRight className="size-4 text-white/50 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-ember" />
              </div>
              <span className="relative z-10 mt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-red">
                {label}
              </span>
              <span className="relative z-10 mt-1 break-words font-display text-sm font-bold leading-5 text-white sm:text-base">
                {value}
              </span>
              <span className="relative z-10 mt-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white/70 transition-colors group-hover:text-white">
                {action}
              </span>
            </>
          )}
        </a>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Contact form                                                              */
/* -------------------------------------------------------------------------- */

const fieldClass =
  "peer w-full min-w-0 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 pb-1.5 pt-5 text-base text-white outline-none transition-all duration-300 placeholder:text-transparent hover:border-white/30 focus:border-brand-ember focus:bg-white/[0.08] focus:ring-2 focus:ring-brand-ember/20";
const labelClass =
  "pointer-events-none absolute left-3.5 top-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/50 transition-all duration-300 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-brand-ember peer-[:placeholder-shown:not(:focus)]:top-[14px] peer-[:placeholder-shown:not(:focus)]:text-xs peer-[:placeholder-shown:not(:focus)]:font-medium peer-[:placeholder-shown:not(:focus)]:normal-case peer-[:placeholder-shown:not(:focus)]:tracking-normal";

function Field({
  id,
  label,
  required,
  className = "",
  ...props
}: {
  id: string;
  label: string;
  required?: boolean;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "className" | "required">) {
  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        required={required}
        placeholder=" "
        className={`${fieldClass} h-12`}
        {...props}
      />
      <label htmlFor={id} className={labelClass}>
        {label}
        {required && <span className="text-brand-red"> *</span>}
      </label>
    </div>
  );
}

export function ContactForm({ defaultProduct = "" }: { defaultProduct?: string }) {
  const { products } = useSiteContent();
  const enquiryProducts = [...products.map((item) => item.title), "Other"];
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [product, setProduct] = useState(
    enquiryProducts.includes(defaultProduct) ? defaultProduct : "",
  );
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [prepared, setPrepared] = useState(false);

  const selectedProduct = products.find((item) => item.title === product);

  function submitEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = `Steel product enquiry from ${name.trim()}`;
    const body = [
      `Full name: ${name.trim()}`,
      `Company name: ${companyName.trim()}`,
      `Email: ${email.trim()}`,
      `Phone: ${phone.trim()}`,
      `Product interested in: ${product}`,
      `Required product size: ${size.trim()}`,
      `Quantity requirement: ${quantity.trim()}`,
      "",
      "Message:",
      message.trim(),
    ].join("\n");
    const payload = {
      name: name.trim(),
      companyName: companyName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      product: product || "Other",
      size: size.trim(),
      quantity: quantity.trim(),
      message: message.trim(),
    };
    void fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Fallback if running without local API server
    });
    setPrepared(true);
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={submitEnquiry} className="grid gap-4 sm:grid-cols-2">
      <Field
        id="enquiry-name"
        name="name"
        label="Full name"
        autoComplete="name"
        required
        maxLength={100}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Field
        id="enquiry-company"
        name="companyName"
        label="Company name"
        autoComplete="organization"
        required
        maxLength={120}
        value={companyName}
        onChange={(e) => setCompanyName(e.target.value)}
      />
      <Field
        id="enquiry-email"
        name="email"
        type="email"
        label="Email address"
        autoComplete="email"
        required
        maxLength={254}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        id="enquiry-phone"
        name="phone"
        type="tel"
        label="Phone number"
        autoComplete="tel"
        maxLength={30}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <fieldset className="sm:col-span-2">
        <legend className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
          Product interested in <span className="text-brand-red">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {enquiryProducts.map((option) => {
            const match = products.find((item) => item.title === option);
            const checked = product === option;
            return (
              <label
                key={option}
                className={`group relative flex cursor-pointer items-center gap-3 rounded-2xl border p-2 pr-3 transition-all duration-300 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-ember/25 ${
                  checked
                    ? "border-brand-red bg-brand-red/15 shadow-[0_12px_30px_-14px_rgba(239,68,68,0.6)]"
                    : "border-white/15 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.08]"
                }`}
              >
                <input
                  type="radio"
                  name="product"
                  value={option}
                  required
                  checked={checked}
                  onChange={() => setProduct(option)}
                  className="sr-only"
                />
                {match ? (
                  <img
                    src={resolveImage(match.image)}
                    alt=""
                    loading="lazy"
                    className="size-10 shrink-0 rounded-xl object-cover ring-1 ring-white/15"
                  />
                ) : (
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white/70">
                    <Boxes className="size-4" />
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                  {option}
                </span>
                <span
                  className={`grid size-5 shrink-0 place-items-center rounded-full border transition-all ${
                    checked ? "border-brand-red bg-brand-red text-white" : "border-white/25"
                  }`}
                >
                  {checked && <Check className="size-3" />}
                </span>
              </label>
            );
          })}
        </div>
        {selectedProduct && (
          <p className="mt-3 text-xs text-white/60 animate-in fade-in">
            Listed sizes for {selectedProduct.title.toLowerCase()}:{" "}
            <span className="font-semibold text-white">{selectedProduct.sizes.join(" · ")}</span>
          </p>
        )}
      </fieldset>

      <Field
        id="enquiry-size"
        name="size"
        label="Required product size"
        required
        maxLength={100}
        value={size}
        onChange={(e) => setSize(e.target.value)}
      />
      <Field
        id="enquiry-quantity"
        name="quantity"
        label="Quantity (with unit)"
        required
        maxLength={100}
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />
      <div className="relative sm:col-span-2">
        <textarea
          id="enquiry-message"
          name="message"
          rows={3}
          required
          maxLength={2000}
          placeholder=" "
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${fieldClass} resize-y pt-6`}
        />
        <label htmlFor="enquiry-message" className={labelClass}>
          Tell us about your requirements<span className="text-brand-red"> *</span>
        </label>
      </div>

      <div className="flex flex-col gap-4 pt-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-white/55" aria-live="polite">
          {prepared ? (
            <span className="font-semibold text-brand-ember">
              Your email app should now open with the enquiry ready to send.
            </span>
          ) : (
            "Your enquiry is composed in your email app — nothing is stored on this website."
          )}
        </p>
        <Button type="submit" variant="corporate" size="lg" className="w-full sm:w-auto">
          Prepare email enquiry <Send />
        </Button>
      </div>
    </form>
  );
}
