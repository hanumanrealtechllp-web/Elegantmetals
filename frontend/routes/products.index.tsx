import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteHeader";
import {
  PageHero,
  ProductGrid,
  ProductSpecTable,
  SectionHeading,
  StatsBand,
} from "@/components/SiteParts";
import { imageSet } from "@/data/products";
import { staticSiteContent, type SiteContent } from "@/data/content";
import { useSiteContent } from "@/data/site-content";
import { companyStructuredData, pageHead } from "@/data/seo";

export const Route = createFileRoute("/products/")({
  component: ProductsPage,
  head: ({ matches }) => {
    const products = // The root route is always the first match; it loads the site content.
      (
        ((matches[0] as { loaderData?: unknown } | undefined)?.loaderData as
          SiteContent | undefined) ?? staticSiteContent
      ).products;
    return pageHead(
      "Steel Products | Billets, Blooms & Round Bars in Visakhapatnam",
      "Explore steel billets, blooms and round bars from Elegant Metals & Minerals Pvt Ltd in Visakhapatnam, with listed product dimensions.",
      "/products",
      {
        "@type": "CollectionPage",
        name: "Steel Products from Elegant Metals & Minerals",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Product",
              name: product.heading,
              description: product.detailDescription,
              category: product.category,
              brand: { "@type": "Brand", name: companyStructuredData.name },
            },
          })),
        },
      },
    );
  },
});

function ProductsPage() {
  const { products } = useSiteContent();
  return (
    <SiteLayout>
      <PageHero
        label="Product catalogue"
        title="Steel products for a range of"
        accent="applications."
        description="Explore our billets, blooms and round bars, and the dimensions provided for each category."
        image={imageSet.blooms.src}
        breadcrumb={[{ label: "Products" }]}
        heroTop="OUR"
        heroBottom="PRODUCTS"
        meta={[
          { label: "Categories", value: `${products.length} products` },
          { label: "Round bars", value: "20 – 380 mm" },
        ]}
      >
        <Button asChild variant="corporate" size="lg">
          <Link to="/contact">
            Ask about availability <ArrowRight />
          </Link>
        </Button>
      </PageHero>

      <section className="shell section-y">
        <SectionHeading
          label="Available categories"
          title="Explore the steel"
          accent="product range."
          description="Open a product to see its listed dimensions and product-specific information."
        />
        <ProductGrid />
        <div className="mt-6 sm:mt-8">
          <StatsBand />
        </div>
      </section>

      <section className="bg-industrial">
        <div className="shell section-y">
          <SectionHeading
            label="Product dimensions"
            title="Compare"
            accent="available sizes."
            description="Ask our team about the product dimensions that suit your requirements."
            action={
              <Button asChild variant="outline">
                <Link to="/contact">
                  Discuss custom dimensions <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ProductSpecTable />
        </div>
      </section>
    </SiteLayout>
  );
}
