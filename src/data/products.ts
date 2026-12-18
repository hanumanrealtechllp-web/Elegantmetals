import billetsImage from "@/frontend/assets/steel-billets-stockyard.jpg";
import logoImage from "@/frontend/assets/elegant-metals-logo-sm.png";
import markImage from "@/frontend/assets/elegant-mark.png";
import roundBarsImage from "@/frontend/assets/steel-round-bars.jpg";
import bloomsImage from "@/frontend/assets/steel-blooms.jpg";
import bundledBarsImage from "@/frontend/assets/bundled-round-bars.jpg";

export const company = {
  name: "Elegant Metals & Minerals Pvt Ltd",
  email: "elegantmetmin@gmail.com",
  phone: "+91 94406 22520",
  phoneHref: "tel:+919440622520",
  address: "Plot No. 4, IDA PedaGantyada, Visakhapatnam – 530022, Andhra Pradesh, India",
  shortAddress: "Plot No. 4, IDA PedaGantyada, Visakhapatnam – 530022",
  city: "Visakhapatnam, Andhra Pradesh",
  directions:
    "https://www.google.com/maps/search/?api=1&query=Plot%20No.%204%2C%20IDA%20PedaGantyada%2C%20Visakhapatnam%2C%20Andhra%20Pradesh%20530022%2C%20India",
};

export const imageSet = {
  logo: logoImage,
  mark: markImage,
  billets: {
    src: billetsImage,
    alt: "Square-section billets and rectangular steel sections in the stockyard",
    label: "Square-section billets",
  },
  roundBars: {
    src: roundBarsImage,
    alt: "Round steel bars arranged in the stockyard",
    label: "Round steel bars",
  },
  blooms: {
    src: bloomsImage,
    alt: "Square and rectangular steel blooms in the stockyard",
    label: "Steel blooms",
  },
  bundledBars: {
    src: bundledBarsImage,
    alt: "Bundles of long round steel bars",
    label: "Bundled round bars",
  },
};

export const products = [
  {
    slug: "billets",
    title: "Billets",
    heading: "Steel Billets",
    category: "Square-section steel",
    description:
      "Steel billets supplied in multiple cross-sectional dimensions for downstream steel processing and industrial requirements.",
    detailDescription:
      "Explore our range of steel billets available in different cross-sectional dimensions for industrial steel processing requirements.",
    sizes: ["65 × 65 mm", "90 × 90 mm", "125 × 125 mm"],
    image: imageSet.billets.src,
    alt: imageSet.billets.alt,
  },
  {
    slug: "blooms",
    title: "Blooms",
    heading: "Steel Blooms",
    category: "Square & rectangular steel",
    description:
      "Steel blooms available in different dimensions to support industrial steel processing and manufacturing requirements.",
    detailDescription:
      "Steel blooms available in different dimensions to support industrial steel processing and manufacturing requirements.",
    sizes: ["150 × 150 mm", "200 × 200 mm", "250 × 250 mm", "250 × 320 mm"],
    image: imageSet.blooms.src,
    alt: imageSet.blooms.alt,
  },
  {
    slug: "round-bars",
    title: "Round Bars",
    heading: "Steel Round Bars",
    category: "Round steel products",
    description:
      "Round steel products available in a wide dimensional range for various industrial and manufacturing applications.",
    detailDescription:
      "Explore round steel products available in a wide range of diameters to support different industrial requirements.",
    sizes: ["20 mm to 380 mm"],
    image: imageSet.roundBars.src,
    alt: imageSet.roundBars.alt,
  },
];

export type Product = (typeof products)[number];

/** Product names offered in the enquiry form (plus "Other"). */
export const enquiryProducts = [...products.map((product) => product.title), "Other"];

export const galleryImages = [
  imageSet.billets,
  imageSet.roundBars,
  imageSet.blooms,
  imageSet.bundledBars,
];

export const applicationAreas = [
  {
    title: "Infrastructure & construction",
    text: "Steel sections and bars for structural and construction-led requirements.",
    icon: "Building2",
  },
  {
    title: "Engineering industries",
    text: "Product categories suited to engineering and machining requirements.",
    icon: "Cog",
  },
  {
    title: "Steel processing",
    text: "Billets and blooms as inputs for downstream steel processing.",
    icon: "Factory",
  },
  {
    title: "Manufacturing",
    text: "Dimensional options to support a range of manufacturing needs.",
    icon: "Boxes",
  },
  {
    title: "Industrial fabrication",
    text: "Round and square sections for fabrication requirements.",
    icon: "Construction",
  },
  {
    title: "General industrial applications",
    text: "Steel products for diverse general industrial requirements.",
    icon: "Wrench",
  },
];

/** Factual figures derived from the listed catalogue — no unsupported claims. */
export const catalogueStats = [
  { value: 3, suffix: "", label: "Steel product categories" },
  { value: 7, suffix: "", label: "Listed billet & bloom sections" },
  { value: 20, suffix: " mm", label: "Smallest round bar diameter" },
  { value: 380, suffix: " mm", label: "Largest round bar diameter" },
];

export const tickerItems = [
  "Billets 65 × 65 mm",
  "Billets 90 × 90 mm",
  "Billets 125 × 125 mm",
  "Blooms 150 × 150 mm",
  "Blooms 200 × 200 mm",
  "Blooms 250 × 250 mm",
  "Blooms 250 × 320 mm",
  "Round bars 20 – 380 mm",
];
