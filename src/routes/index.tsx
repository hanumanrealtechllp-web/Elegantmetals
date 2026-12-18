import type { CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, CircleCheck } from "lucide-react";
import { Button } from "@/frontend/components/ui/button";
import { SiteLayout } from "@/frontend/components/SiteHeader";
import {
  ApplicationsGrid,
  BusinessApproach,
  HomeHero,
  ImageCollage,
  ImageGallery,
  ProcessSteps,
  ProductGrid,
  SectionEyebrow,
  SectionHeading,
  SectionTitle,
  StatsBand,
  TickerBand,
} from "@/frontend/components/SiteParts";
import { company, imageSet } from "@/data/products";
import { companyStructuredData, pageHead } from "@/data/seo";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () =>
    pageHead(
      "Steel Billets, Blooms & Round Bars | Elegant Metals, Visakhapatnam",
      "Explore billets, blooms and round bars from Elegant Metals & Minerals Pvt Ltd in Visakhapatnam, Andhra Pradesh.",
      "/",
      companyStructuredData,
    ),
});

function HomePage() {
  return (
    <SiteLayout>
      <HomeHero />
      <TickerBand />

      {/* About intro */}
      <section className="relative overflow-hidden bg-gradient-to-b from-background via-industrial/60 to-background">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -left-32 top-16 size-80 rounded-full bg-brand-purple/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-24 size-80 rounded-full bg-brand-red/[0.06] blur-3xl" />

        <div className="shell relative py-3 sm:py-4">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
            <div>
              <div
                data-reveal=""
                className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/80 px-3 py-1 shadow-xs backdrop-blur-sm"
              >
                <SectionEyebrow>About Elegant</SectionEyebrow>
                <span aria-hidden="true" className="h-3 w-px bg-border" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {company.city}
                </span>
              </div>
              <SectionTitle
                title="Building strength through"
                accent="quality steel."
                className="mt-2.5"
              />
              <p
                data-reveal=""
                style={{ "--d": "160ms" } as CSSProperties}
                className="mt-2.5 border-l-2 border-brand-red pl-3.5 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6"
              >
                {company.name} focuses on supplying steel products to support diverse industrial and
                infrastructure requirements. Our range includes billets, blooms and round bars in a
                variety of dimensions.
              </p>
              <ul className="mt-4 grid gap-2">
                {[
                  "Clear communication from enquiry to supply",
                  "Help identifying the dimensions suited to your requirement",
                  "A focused range of billets, blooms and round bars",
                ].map((item, index) => (
                  <li
                    key={item}
                    data-reveal="left"
                    style={{ "--d": `${200 + index * 90}ms` } as CSSProperties}
                    className="group flex items-center gap-3 rounded-xl border border-border/80 bg-card/90 px-3 py-2 shadow-xs transition-[border-color,box-shadow] duration-300 hover:border-brand-red/30 hover:shadow-md"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-red/10 text-brand-red transition-colors duration-300 group-hover:bg-brand-red group-hover:text-white">
                      <CircleCheck className="size-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <div
                data-reveal=""
                style={{ "--d": "420ms" } as CSSProperties}
                className="mt-4 flex flex-wrap gap-2.5"
              >
                <Button asChild variant="ink">
                  <Link to="/about">
                    Explore our company <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/infrastructure">
                    See our stockyard <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
            <ImageCollage primary={imageSet.billets} secondary={imageSet.bundledBars} />
          </div>
          <div className="mt-4">
            <StatsBand />
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="bg-industrial">
        <div className="shell py-3 sm:py-4">
          <SectionHeading
            label="Our product range"
            title="Steel products."
            accent="Multiple possibilities."
            description="Choose from our product categories and explore the dimensions supplied for each."
            action={
              <Button asChild variant="outline">
                <Link to="/products">
                  Browse all products <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ProductGrid />
        </div>
      </section>

      {/* Why Elegant */}
      <section className="relative overflow-hidden bg-background">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="shell section-y relative">
          <SectionHeading
            label="A considered approach"
            title="Your reliable partner in"
            accent="steel products."
            description="Product choice, clear specifications and a responsive point of contact — focused on what matters to your requirements."
            singleLineDescription
          />
          <BusinessApproach />
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-background">
        <div className="shell section-y">
          <SectionHeading
            label="Product photography"
            title="A closer look at"
            accent="our steel."
            description="The real steel sections and bar products shown in our stockyard photography."
          />
          <ImageGallery />
        </div>
      </section>

      {/* Applications */}
      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Industrial applications"
            title="Supporting diverse"
            accent="industrial requirements."
            description="Product categories to explore across a range of general industrial application areas."
          />
          <ApplicationsGrid />
        </div>
      </section>

      {/* How to enquire */}
      <section className="bg-background">
        <div className="shell section-y">
          <SectionHeading
            label="How to enquire"
            title="From requirement to conversation"
            accent="in four steps."
            description="We focus on product dimensions, careful handling and clear communication — without unsupported credentials or claims."
            singleLineDescription
            action={
              <Button asChild variant="outline">
                <Link to="/quality">
                  Our quality approach <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ProcessSteps />
        </div>
      </section>
    </SiteLayout>
  );
}
