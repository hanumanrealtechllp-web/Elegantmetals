import type { CSSProperties } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { SiteLayout } from "@/components/SiteHeader";
import {
  CompanyContactStrip,
  ContactForm,
  PageHero,
  SectionEyebrow,
  SectionHeading,
  SectionTitle,
} from "@/components/SiteParts";
import { company, imageSet } from "@/data/products";
import { companyStructuredData, pageHead } from "@/data/seo";

type ContactSearch = { product?: string };

export const Route = createFileRoute("/contact")({
  // Products come from the database, so any short name is kept; the form ignores unknown ones.
  validateSearch: (search: Record<string, unknown>): ContactSearch =>
    typeof search["product"] === "string" && search["product"].length <= 160
      ? { product: search["product"] }
      : {},
  component: ContactPage,
  head: () =>
    pageHead(
      "Contact Elegant Metals | Visakhapatnam Steel Enquiries",
      "Call or email Elegant Metals & Minerals in Visakhapatnam about billets, blooms, round bars and product dimensions.",
      "/contact",
      {
        "@type": "ContactPage",
        name: "Contact Elegant Metals & Minerals Pvt Ltd",
        mainEntity: companyStructuredData,
      },
    ),
});

function ContactPage() {
  const { product } = Route.useSearch();

  return (
    <SiteLayout>
      <PageHero
        label="Contact our team"
        title="Let's discuss your"
        accent="requirements."
        description="Get in touch about billets, blooms, round bars or a specific steel product dimension."
        image={imageSet.bundledBars.src}
        breadcrumb={[{ label: "Contact" }]}
      />

      <section className="shell section-y">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-stretch lg:gap-8">
          <div
            data-reveal=""
            className="grain relative min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-ink-gradient p-5 text-white shadow-[0_32px_70px_-24px_rgba(15,18,35,0.65)] sm:p-7"
          >
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
            <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-80" />
            <div className="relative z-10">
              <SectionHeading
                light
                label="Product enquiry"
                title="Tell us what"
                accent="you're looking for."
                description="Complete the form and your email app will prepare a message to our team."
              />
              <ContactForm key={product ?? "none"} defaultProduct={product ?? ""} />
            </div>
          </div>

          <aside className="flex min-w-0">
            <div className="grain relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-ink-gradient p-5 text-white shadow-[0_32px_70px_-24px_rgba(15,18,35,0.65)] sm:p-7">
              <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-50" />
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand-ember to-transparent opacity-80" />
              <div>
                <div data-reveal="">
                  <SectionEyebrow light>Get in touch</SectionEyebrow>
                </div>
                <SectionTitle
                  title="Your steel requirements,"
                  accent="directly to our team."
                  light
                  compact
                  className="mt-2"
                />
                <p
                  data-reveal=""
                  style={{ "--d": "160ms" } as CSSProperties}
                  className="mt-3 text-xs leading-5 text-white/65 sm:text-sm sm:leading-6"
                >
                  Share the product, dimensions and quantity you are interested in so the discussion
                  can focus on your requirements.
                </p>
              </div>
              <div className="my-6 grid gap-2.5">
                <a
                  href={company.phoneHref}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-colors hover:border-brand-red/40 hover:bg-white/10"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-ember to-brand-red">
                    <Phone className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                      Phone
                    </span>
                    <span className="mt-0.5 block font-display text-lg font-bold tabular-nums">
                      {company.phone}
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-ember" />
                </a>
                <a
                  href={`mailto:${company.email}`}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-white/25 hover:bg-white/10"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10">
                    <Mail className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                      Email
                    </span>
                    <span className="mt-0.5 block break-all text-sm font-semibold">
                      {company.email}
                    </span>
                  </span>
                </a>
                <a
                  href={company.directions}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-white/25 hover:bg-white/10"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10">
                    <MapPin className="size-4 text-brand-ember" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                      Address
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-white/80">
                      {company.shortAddress}
                    </span>
                  </span>
                </a>
              </div>
              <p className="flex items-start gap-3 border-t border-white/10 pt-5 text-left text-xs leading-5 text-white/55">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-brand-ember" />
                Please contact us directly to discuss your requirements.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Our location"
            title="Find us at"
            accent="IDA PedaGantyada."
            description={company.address}
            action={
              <a
                href={company.directions}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-ink-2"
              >
                <MapPin className="size-4" />
                Get directions
                <ArrowUpRight className="size-4" />
              </a>
            }
          />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-stretch">
            <CompanyContactStrip vertical />
            <div
              data-reveal="clip"
              className="grain relative flex min-h-[280px] overflow-hidden rounded-[2rem] border border-white/10 bg-ink-gradient p-2.5 shadow-[0_32px_80px_-24px_rgba(15,18,35,0.65)] lg:min-h-0"
            >
              <span className="pointer-events-none absolute inset-x-10 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent opacity-80" />
              <iframe
                title="Map showing Plot No. 4, IDA PedaGantyada, Visakhapatnam, Andhra Pradesh 530022, India"
                src={`https://maps.google.com/maps?q=${encodeURIComponent("Plot No. 4, IDA PedaGantyada, Visakhapatnam, Andhra Pradesh 530022, India")}&output=embed`}
                className="h-[280px] w-full rounded-[1.5rem] border-0 grayscale-[25%] lg:h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
