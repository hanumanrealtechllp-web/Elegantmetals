import type { CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteHeader";
import {
  ImageGallery,
  PageHero,
  ProductGrid,
  SectionEyebrow,
  SectionHeading,
  SectionTitle,
} from "@/components/SiteParts";
import { reveal } from "@/components/motion";
import { imageSet } from "@/data/products";
import { resolveImage } from "@/data/images";
import { useSiteContent } from "@/data/site-content";
import { companyStructuredData, pageHead } from "@/data/seo";

export const Route = createFileRoute("/infrastructure")({
  component: InfrastructurePage,
  head: () =>
    pageHead(
      "Steel Product Photos | Elegant Metals & Minerals, Visakhapatnam",
      "View company photographs of steel billets, blooms and round bars from Elegant Metals & Minerals in Visakhapatnam.",
      "/infrastructure",
      {
        "@type": "CollectionPage",
        name: "Steel Product Photography",
        about: companyStructuredData,
      },
    ),
});

function InfrastructurePage() {
  // The first four approved stockyard photos.
  const tiles = useSiteContent()
    .gallery.slice(0, 4)
    .map((item) => ({
      key: item.id,
      label: item.label,
      photo: { src: resolveImage(item.src), alt: item.alt },
    }));
  return (
    <SiteLayout>
      <PageHero
        label="Product photography"
        title="A closer look at the"
        accent="steel we supply."
        description="Explore photographs of steel products in our stockyard. The gallery shows actual products — not factory or machinery claims."
        image={imageSet.blooms.src}
        breadcrumb={[{ label: "Infrastructure" }]}
        heroTop="STEEL"
        heroBottom="STOCKYARD"
        meta={[
          { label: "Location", value: "Visakhapatnam" },
          { label: "Photographs", value: "Actual stock" },
        ]}
      >
        <Button asChild variant="hero" size="lg">
          <Link to="/products">
            Explore product categories <ArrowRight />
          </Link>
        </Button>
      </PageHero>

      <section className="shell section-y">
        <SectionHeading
          label="Company photography"
          title="Steel products"
          accent="in the stockyard."
          description="Select any photograph to view it full size."
          action={
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground">
              <Camera className="size-4 text-brand-red" />
              Actual company photographs
            </span>
          }
        />
        <ImageGallery masonry />
      </section>

      <section className="relative overflow-hidden bg-background">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="shell section-y relative grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-10">
          <div>
            <div data-reveal="">
              <SectionEyebrow>Product handling &amp; presentation</SectionEyebrow>
            </div>
            <SectionTitle
              title="Steel products,"
              accent="presented as they are."
              className="mt-2"
            />
            <p
              data-reveal=""
              style={{ "--d": "160ms" } as CSSProperties}
              className="mt-2.5 text-xs sm:text-sm leading-5 sm:leading-6 text-muted-foreground"
            >
              The photographs show steel products arranged in an outdoor stockyard setting. Get in
              touch to ask about specific products and dimensions.
            </p>
            <div data-reveal="" style={{ "--d": "240ms" } as CSSProperties} className="mt-4">
              <Button asChild variant="corporate">
                <Link to="/products">
                  View available categories <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
            {tiles.map((item, index) => (
              <article
                key={item.key}
                {...reveal(index, "scale", 110)}
                className="group relative min-w-0 overflow-hidden rounded-none border border-border bg-card shadow-sm"
              >
                <img
                  src={item.photo.src}
                  alt={item.photo.alt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-80" />
                <span className="absolute inset-x-0 bottom-0 p-3 font-display text-xs font-bold sm:text-sm text-white">
                  {item.label}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="shell section-y">
        <SectionHeading
          label="Product categories"
          title="Explore the steel"
          accent="product range."
        />
        <ProductGrid />
      </section>
    </SiteLayout>
  );
}
