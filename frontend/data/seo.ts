import { company } from "@/data/products";

type StructuredData = Record<string, unknown>;

export const companyStructuredData = {
  "@type": "Organization",
  name: company.name,
  email: company.email,
  telephone: company.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Plot No. 4, IDA PedaGantyada",
    addressLocality: "Visakhapatnam",
    postalCode: "530022",
    addressRegion: "Andhra Pradesh",
    addressCountry: "IN",
  },
};

export function pageHead(
  title: string,
  description: string,
  path: string,
  structuredData?: StructuredData,
  ogType = "website",
) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: ogType },
      { property: "og:url", content: path },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: path }],
    ...(structuredData
      ? {
          scripts: [
            {
              type: "application/ld+json",
              children: JSON.stringify({ "@context": "https://schema.org", ...structuredData }),
            },
          ],
        }
      : {}),
  };
}
