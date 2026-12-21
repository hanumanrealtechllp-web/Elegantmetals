import { products } from "@/data/products";

/** Website content as stored in MySQL and shown on the public pages. */
export interface ProductRecord {
  slug: string;
  title: string;
  heading: string;
  category: string;
  description: string;
  detailDescription: string;
  sizes: string[];
  image: string;
  alt: string;
}

export type PublishStatus = "Active" | "Draft";

export interface InfrastructureRecord {
  id: string;
  label: string;
  category: string;
  src: string;
  alt: string;
  status: PublishStatus;
}

export interface QualityRecord {
  id: string;
  title: string;
  description: string;
  image: string;
  status: PublishStatus;
}

export interface SiteContent {
  products: ProductRecord[];
  /** Active infrastructure photos. */
  gallery: InfrastructureRecord[];
  /** Active quality points. */
  quality: QualityRecord[];
}

const productImageKeys: Record<string, string> = {
  billets: "asset:billets",
  blooms: "asset:blooms",
  "round-bars": "asset:round-bars",
};

export const defaultProducts: ProductRecord[] = products.map((item) => ({
  slug: item.slug,
  title: item.title,
  heading: item.heading,
  category: item.category,
  description: item.description,
  detailDescription: item.detailDescription,
  sizes: [...item.sizes],
  image: productImageKeys[item.slug] ?? item.image,
  alt: item.alt,
}));

export const defaultInfrastructure: InfrastructureRecord[] = [
  {
    id: "INF-01",
    label: "Steel billets",
    category: "Square-section storage",
    src: "asset:billets",
    alt: "Square-section billets and rectangular steel sections in the stockyard",
    status: "Active",
  },
  {
    id: "INF-02",
    label: "Steel blooms",
    category: "Heavy section yard",
    src: "asset:blooms",
    alt: "Square and rectangular steel blooms in the stockyard",
    status: "Active",
  },
  {
    id: "INF-03",
    label: "Steel round bars",
    category: "Diameter-sorted bay",
    src: "asset:round-bars",
    alt: "Round steel bars arranged in the stockyard",
    status: "Active",
  },
  {
    id: "INF-04",
    label: "Bundled round bars",
    category: "Dispatch staging",
    src: "asset:bundled-bars",
    alt: "Bundles of long round steel bars",
    status: "Active",
  },
];

export const defaultQuality: QualityRecord[] = [
  {
    id: "QLT-01",
    title: "Product requirements",
    description:
      "Start with the steel product category and the details that matter to your requirements.",
    image: "",
    status: "Active",
  },
  {
    id: "QLT-02",
    title: "Dimensions",
    description:
      "The available sizes are presented clearly so you can identify the dimensions that interest you.",
    image: "",
    status: "Active",
  },
  {
    id: "QLT-03",
    title: "Clear communication",
    description: "Share your product and quantity requirements directly with our team.",
    image: "",
    status: "Active",
  },
];

/** Shown when the database cannot be reached, so the site never goes blank. */
export const staticSiteContent: SiteContent = {
  products: defaultProducts,
  gallery: defaultInfrastructure,
  quality: defaultQuality,
};
