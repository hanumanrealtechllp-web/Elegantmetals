import type { CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, PackageCheck, Truck } from "lucide-react";
import { Button } from "@/frontend/components/ui/button";
import { SiteLayout } from "@/frontend/components/SiteHeader";
import {
  ApplicationsGrid,
  BusinessApproach,
  CardFireOverlay,
  ImageCollage,
  PageHero,
  ProductGrid,
  SectionEyebrow,
  SectionHeading,
  SectionTitle,
  StatsBand,
  TiltSteelCard,
} from "@/frontend/components/SiteParts";
import { imageSet } from "@/data/products";
import { companyStructuredData, pageHead } from "@/data/seo";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () =>
    pageHead(
      "About Elegant Metals | Steel Products in Visakhapatnam",
      "Learn about Elegant Metals & Minerals Pvt Ltd in Visakhapatnam and explore its billets, blooms and round bars.",
      "/about",
      {
        "@type": "AboutPage",
        name: "About Elegant Metals & Minerals Pvt Ltd",
        about: companyStructuredData,
      },
    ),
});

const focusAreas = [
  { icon: PackageCheck, title: "Product categories", text: "Billets, blooms and round bars." },
  {
    icon: Truck,
    title: "Supply requirements",
    text: "Enquiries considered around the requested product and dimensions.",
  },
  {
    icon: CircleCheck,
    title: "Customer commitment",
    text: "Professional communication and dependable business relationships.",
  },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        label="About Elegant"
        title="Steel products."
        accent="Thoughtfully supplied."
        description="An industrial steel products business focused on billets, blooms, round bars and responsive customer service."
        image={imageSet.billets.src}
        breadcrumb={[{ label: "About us" }]}
        heroTop="ABOUT"
        heroBottom="ELEGANT"
      >
        <Button asChild variant="corporate" size="lg">
          <Link to="/contact">
            Discuss your requirements <ArrowRight />
          </Link>
        </Button>
      </PageHero>

      <section className="shell section-y">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-10">
          <ImageCollage primary={imageSet.blooms} secondary={imageSet.roundBars} />
          <div>
            <div data-reveal="">
              <SectionEyebrow>Who we are</SectionEyebrow>
            </div>
            <SectionTitle title="Built around your" accent="steel requirements." className="mt-2" />
            <p
              data-reveal=""
              style={{ "--d": "160ms" } as CSSProperties}
              className="mt-2.5 text-xs sm:text-sm leading-5 sm:leading-6 text-muted-foreground"
            >
              Elegant Metals &amp; Minerals Pvt Ltd is focused on supplying quality steel products
              to support diverse industrial and infrastructure requirements. The product range
              includes billets, blooms and round bars available in a variety of dimensions.
            </p>
            <p
              data-reveal=""
              style={{ "--d": "220ms" } as CSSProperties}
              className="mt-2 text-xs sm:text-sm leading-5 sm:leading-6 text-muted-foreground"
            >
              We value clear enquiries, dependable communication and a professional relationship
              throughout the product selection process.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-3.5 sm:mt-10 md:grid-cols-3">
          {focusAreas.map(({ icon: Icon, title, text }, index) => (
            <TiltSteelCard
              key={title}
              index={index}
              step={110}
              className="flex min-h-[195px] flex-col p-4 sm:p-5"
            >
              <CardFireOverlay />
              <div className="relative z-10 flex items-center justify-between">
                <span
                  className="select-none text-3xl leading-none tracking-tighter text-white/20 transition-colors duration-500 group-hover:text-brand-ember/60"
                  style={{ fontFamily: "'Archivo Black', sans-serif" }}
                >
                  0{index + 1}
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
      </section>

      <section className="relative overflow-hidden bg-background">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="shell section-y relative">
          <SectionHeading
            label="How we work"
            title="A practical,"
            accent="customer-focused approach."
            description="We keep the conversation focused on products, dimensions, availability and the information customers need."
          />
          <BusinessApproach />
          <div className="mt-6 sm:mt-8">
            <StatsBand />
          </div>
        </div>
      </section>

      <section className="shell section-y">
        <SectionHeading
          label="Where our products fit"
          title="Supporting a range of"
          accent="industrial needs."
          description="Common application areas associated with these product categories."
        />
        <ApplicationsGrid />
      </section>

      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Steel product categories"
            title="Explore the"
            accent="range."
            action={
              <Button asChild variant="outline">
                <Link to="/products">
                  All products <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ProductGrid />
        </div>
      </section>
    </SiteLayout>
  );
}
