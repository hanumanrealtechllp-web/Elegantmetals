import { describe, expect, it } from "vitest";
import type { ProductRecord } from "@/data/content";
import { buildRecord, ContentError } from "./content";

const product = {
  title: "Steel Ingots",
  description: "Ingots for re-melting.",
  sizes: "100 × 100 mm, 140 × 140 mm, 100 × 100 mm",
  image: "asset:billets",
};

describe("content records", () => {
  it("builds a product from form input", () => {
    const record = buildRecord("products", product) as ProductRecord;
    expect(record.slug).toBe("steel-ingots");
    expect(record.sizes).toEqual(["100 × 100 mm", "140 × 140 mm"]);
    expect(record.detailDescription).toBe("Ingots for re-melting.");
  });

  it("keeps the product address when the name is edited", () => {
    const current = buildRecord("products", product);
    const edited = buildRecord("products", { title: "Cast Ingots" }, current) as ProductRecord;
    expect(edited.slug).toBe("steel-ingots");
    expect(edited.title).toBe("Cast Ingots");
  });

  it("refuses unsafe or missing images", () => {
    for (const image of ["javascript:alert(1)", "/etc/passwd", 'https://x.y/a"onerror=1', ""]) {
      expect(() => buildRecord("products", { ...product, image })).toThrow(ContentError);
    }
    expect(() => buildRecord("quality", { title: "t", description: "d", image: "" })).not.toThrow();
  });

  it("keeps the id saved in a request when it is approved", () => {
    const first = buildRecord("infrastructure", { label: "Bay", src: "asset:blooms" });
    const approved = buildRecord("infrastructure", first as unknown as Record<string, unknown>);
    expect((approved as { id: string }).id).toBe((first as { id: string }).id);
  });

  it("requires a name, a description and sizes", () => {
    expect(() => buildRecord("products", { ...product, title: " " })).toThrow("product name");
    expect(() => buildRecord("products", { ...product, sizes: "" })).toThrow("size");
    expect(() => buildRecord("quality", { title: "t" })).toThrow("details");
  });
});
