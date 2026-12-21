import type { CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ClipboardCheck, MessageSquareText, Ruler } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteHeader";
import {
  CardFireOverlay,
  darkSteelCardClass,
  PageHero,
  ProcessSteps,
  SectionEyebrow,
  SectionHeading,
  SectionTitle,
} from "@/components/SiteParts";
import { reveal, spotlight } from "@/components/motion";
import { imageSet } from "@/data/products";
import { resolveImage } from "@/data/images";
import { useSiteContent } from "@/data/site-content";
import { companyStructuredData, pageHead } from "@/data/seo";

export const Route = createFileRoute("/quality")({
  component: QualityPage,
  head: () =>
    pageHead(
      "Product Dimensions & Enquiries | Elegant Metals",
      "Review listed billet, bloom and round bar dimensions from Elegant Metals & Minerals, then contact the team with your requirements.",
      "/quality",
      {
        "@type": "WebPage",
        name: "Product Dimensions and Enquiries",
        about: companyStructuredData,
      },
    ),
});

const approachIcons = [ClipboardCheck, Ruler, MessageSquareText];

function QualityPage() {
  const { products, quality } = useSiteContent();
  // Quality points come from the database; icons repeat in order.
  const approach = quality.map((item, index) => ({
    key: item.id,
    icon: approachIcons[index % approachIcons.length]!,
    title: item.title,
    text: item.description,
    image: resolveImage(item.image),
  }));
  return (
    <SiteLayout>
      <PageHero
        label="Quality & customer commitment"
        title="Committed to quality."
        accent="Focused on reliability."
        description="A considered approach to product dimensions, handling and customer communication."
        image={imageSet.roundBars.src}
        breadcrumb={[{ label: "Quality" }]}
        heroTop="QUALITY"
        heroBottom="STANDARDS"
      />

      <section className="relative overflow-hidden bg-background">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="shell section-y relative">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-10">
            <div>
              <div
                data-reveal=""
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-3 py-1 shadow-xs backdrop-blur-sm"
              >
                <SectionEyebrow>Our quality approach</SectionEyebrow>
              </div>
              <SectionTitle
                title="Attention to the details"
                accent="behind each enquiry."
                className="mt-3"
              />
              <p
                data-reveal=""
                style={{ "--d": "160ms" } as CSSProperties}
                className="mt-3 border-l-2 border-brand-red pl-3.5 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6"
              >
                We focus on the product category and dimensional requirements communicated by each
                customer. Our approach centres on clear information, professional communication and
                a dependable business relationship.
              </p>
              <div
                data-reveal=""
                style={{ "--d": "220ms" } as CSSProperties}
                className="grain relative mt-3.5 overflow-hidden rounded-2xl border border-white/10 bg-ink-gradient p-4 text-white shadow-md"
              >
                <span className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-brand-ember to-brand-red" />
                <p className="pl-2 text-xs leading-5 text-white/75 sm:text-sm sm:leading-6">
                  Formal certificates, testing facilities and product specifications not listed here
                  are not assumed. Contact our team for information about a specific enquiry.
                </p>
              </div>
              <div data-reveal="" style={{ "--d": "280ms" } as CSSProperties} className="mt-4">
                <Button asChild variant="corporate">
                  <Link to="/contact">
                    Discuss your requirements <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-3.5">
              {approach.map(({ key, icon: Icon, title, text, image }, i) => (
                <article
                  key={key}
                  {...reveal(i, "right", 120)}
                  onPointerMove={spotlight}
                  className={`${darkSteelCardClass} flex gap-4 p-4 sm:p-5`}
                >
                  <CardFireOverlay />
                  {image ? (
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      className="relative z-10 size-16 shrink-0 rounded-xl border border-white/15 object-cover sm:size-20"
                    />
                  ) : (
                    <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-all duration-500 group-hover:scale-105 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-ember group-hover:to-brand-red">
                      <Icon className="size-5" />
                    </span>
                  )}
                  <div className="relative z-10 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3
                        className="text-base uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember sm:text-lg"
                        style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
                      >
                        {title}
                      </h3>
                      <span
                        className="select-none text-2xl tabular-nums text-white/20 transition-colors duration-500 group-hover:text-brand-ember/60"
                        style={{ fontFamily: "'Archivo Black', sans-serif" }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-white/65 sm:text-sm sm:leading-6">
                      {text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Product dimensions"
            title="Explore the sizes listed"
            accent="for each product."
            description="Enquire about the product and dimensions that match your requirements."
            action={
              <Button asChild variant="outline">
                <Link to="/products">
                  View all products <ArrowRight />
                </Link>
              </Button>
            }
          />
          <div className="grid gap-3.5 lg:grid-cols-3">
            {products.map((product, index) => (
              <article
                key={product.slug}
                {...reveal(index, undefined, 120)}
                onPointerMove={spotlight}
                className={`${darkSteelCardClass} flex flex-col`}
              >
                <CardFireOverlay />
                <div className="relative h-44 overflow-hidden sm:h-48">
                  <img
                    src={resolveImage(product.image)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105 [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/35 via-transparent to-transparent" />
                  <h3
                    className="absolute bottom-3 left-4 text-lg uppercase tracking-tight text-white transition-colors duration-300 group-hover:text-brand-ember sm:text-xl"
                    style={{ fontFamily: "'Archivo Black', sans-serif", fontWeight: 400 }}
                  >
                    {product.heading}
                  </h3>
                </div>
                <div className="relative z-10 flex flex-1 flex-col p-4">
                  <ul className="grid gap-1.5">
                    {product.sizes.map((size) => (
                      <li
                        key={size}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85"
                      >
                        <span className="flex items-center gap-1.5 text-white/60">
                          <Ruler className="size-3 text-brand-ember" /> Size
                        </span>
                        <span className="font-display font-bold tabular-nums text-white">
                          {size}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/products/$productSlug"
                    params={{ productSlug: product.slug }}
                    className="mt-auto flex items-center justify-between border-t border-white/10 pt-3 text-xs font-bold uppercase tracking-[0.12em] text-white/80 transition-colors after:absolute after:inset-0 group-hover:text-white"
                  >
                    View dimensions
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="shell section-y">
        <SectionHeading
          label="Our commitment"
          title="Responsive, professional"
          accent="communication."
          description="We welcome enquiries that include a product category, preferred dimensions and quantity, so our team can better understand your requirements."
        />
        <ProcessSteps />
      </section>
    </SiteLayout>
  );
}
