import type { CSSProperties } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteHeader";
import {
  ApplicationsGrid,
  ImageGallery,
  PageHero,
  SectionEyebrow,
  SectionHeading,
  SectionTitle,
  SizeGrid,
} from "@/components/SiteParts";
import { reveal } from "@/components/motion";
import { company } from "@/data/products";
import { resolveImage } from "@/data/images";
import { getSiteContent } from "@/data/site-content";
import { companyStructuredData, pageHead } from "@/data/seo";

export const Route = createFileRoute("/products/$productSlug")({
  loader: async ({ params }) => {
    const { products } = await getSiteContent();
    const product = products.find((item) => item.slug === params.productSlug);
    if (!product) throw notFound();
    return { product, related: products.filter((item) => item.slug !== product.slug) };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    return product
      ? pageHead(
          `${product.heading} | Elegant Metals, Visakhapatnam`,
          `${product.detailDescription} Available sizes: ${product.sizes.join(", ")}.`,
          `/products/${product.slug}`,
          {
            "@type": "Product",
            name: product.heading,
            description: product.detailDescription,
            category: product.category,
            size: product.sizes.join(", "),
            brand: { "@type": "Brand", name: companyStructuredData.name },
          },
          "product",
        )
      : pageHead(
          "Steel Product | Elegant Metals & Minerals",
          "Explore steel products from Elegant Metals & Minerals Pvt Ltd in Visakhapatnam.",
          "/products",
        );
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { product, related } = Route.useLoaderData();
  const isRange = product.sizes.length === 1;

  return (
    <SiteLayout>
      <PageHero
        label={product.category}
        title={product.heading}
        description={product.detailDescription}
        image={resolveImage(product.image)}
        breadcrumb={[{ label: "Products", to: "/products" }, { label: product.title }]}
        meta={[
          { label: "Category", value: product.category },
          {
            label: isRange ? "Diameter range" : "Listed sizes",
            value: isRange ? (product.sizes[0] ?? "") : `${product.sizes.length} sections`,
          },
        ]}
      >
        <Button asChild variant="corporate" size="lg">
          <Link to="/contact" search={{ product: product.title }}>
            Request a product enquiry <ArrowRight />
          </Link>
        </Button>
      </PageHero>

      <section className="relative overflow-hidden bg-background">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="shell section-y relative">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-10">
            <figure
              data-reveal="clip"
              className="group relative overflow-hidden rounded-3xl border border-ink/10 bg-ink shadow-[0_28px_65px_-22px_rgba(15,18,35,0.5)]"
            >
              <img
                src={resolveImage(product.image)}
                alt={product.alt}
                className="aspect-[4/3] max-h-[400px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
              <span className="glass absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                <span className="size-1.5 rounded-full bg-brand-red" />
                {product.category}
              </span>
              <figcaption className="glass absolute bottom-4 left-4 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white">
                {product.heading} — stockyard photograph
              </figcaption>
            </figure>

            <div>
              <div
                data-reveal=""
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-3 py-1 shadow-xs backdrop-blur-sm"
              >
                <SectionEyebrow>Product overview</SectionEyebrow>
              </div>
              <SectionTitle
                title={`${product.heading},`}
                accent="for your next requirement."
                className="mt-3"
              />
              <p
                data-reveal=""
                style={{ "--d": "160ms" } as CSSProperties}
                className="mt-3 border-l-2 border-brand-red pl-3.5 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6"
              >
                {product.description}
              </p>

              <div
                {...reveal(3)}
                className="grain relative mt-4 overflow-hidden rounded-2xl border border-white/10 bg-ink-gradient text-white shadow-[0_24px_55px_-20px_rgba(15,18,35,0.6)]"
              >
                <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
                <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-80" />
                <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/55">
                  <span>Specification</span>
                  <span className="text-brand-ember">{isRange ? "Range" : "Sizes"}</span>
                </div>
                <dl className="relative z-10 divide-y divide-white/10">
                  <div className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                    <dt className="text-white/60">Category</dt>
                    <dd className="text-right font-semibold text-white">{product.category}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 px-5 py-3 text-sm">
                    <dt className="text-white/60">Dimensions</dt>
                    <dd className="flex flex-wrap justify-end gap-1.5">
                      {product.sizes.map((size) => (
                        <span
                          key={size}
                          className="rounded-md border border-white/15 bg-white/[0.07] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-white"
                        >
                          {size}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                    <dt className="text-white/60">Supplied from</dt>
                    <dd className="text-right font-semibold text-white">Visakhapatnam</dd>
                  </div>
                </dl>
              </div>

              <p
                {...reveal(4)}
                className="mt-3.5 flex items-start gap-2.5 text-left text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-brand-red" />
                Share the product size and quantity you need, and our team will discuss your
                requirements.
              </p>
              <div {...reveal(5)} className="mt-4 flex flex-wrap gap-2.5">
                <Button asChild variant="corporate">
                  <Link to="/contact" search={{ product: product.title }}>
                    Enquire about {product.title.toLowerCase()} <ArrowUpRight />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <a href={company.phoneHref}>
                    <Phone /> Call
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Available dimensions"
            title={`Explore ${product.title.toLowerCase()}`}
            accent="sizes."
            description={
              isRange
                ? "The stated range is 20 mm to 380 mm. Ask us about the diameters you are interested in."
                : "Contact us to discuss a listed dimension for your requirements."
            }
          />
          <SizeGrid sizes={product.sizes} />
        </div>
      </section>

      <section className="shell section-y">
        <SectionHeading
          label="Industrial applications"
          title="A range of"
          accent="product applications."
          description="Product categories suited to various general industrial requirements."
        />
        <ApplicationsGrid />
      </section>

      {product.slug === "round-bars" && (
        <section className="grain relative isolate overflow-hidden bg-ink-gradient">
          <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60" />
          <div className="shell section-y">
            <SectionHeading
              light
              label="Round bar photography"
              title="A closer look at"
              accent="round steel."
            />
            <ImageGallery masonry />
          </div>
        </section>
      )}

      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Related product categories"
            title="Explore more"
            accent="steel products."
          />
          <div className="grid gap-3.5 md:grid-cols-2">
            {related.map((item, index) => (
              <Link
                key={item.slug}
                to="/products/$productSlug"
                params={{ productSlug: item.slug }}
                {...reveal(index, undefined, 120)}
                className="group relative flex min-h-[170px] sm:min-h-[190px] items-end overflow-hidden rounded-xl border border-border bg-ink p-4 text-white sm:p-5 shadow-sm"
              >
                <img
                  src={resolveImage(item.image)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover opacity-70 transition-all duration-700 group-hover:scale-105 group-hover:opacity-85"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
                <span className="relative flex w-full items-end justify-between gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">
                      {item.category}
                    </span>
                    <span className="mt-1 block font-display text-lg font-bold sm:text-xl">
                      {item.heading}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-white/65">
                      {item.sizes.join(" · ")}
                    </span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-[-45deg]">
                    <ArrowRight className="size-4" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
