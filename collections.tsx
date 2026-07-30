import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { useProducts } from "@/hooks/useProducts";

const searchSchema = z.object({
  cat: z.enum(["Necklaces", "Earrings", "Rings", "Bracelets"]).optional(),
});

export const Route = createFileRoute("/collections")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Collections — Élara Fine Jewelry" },
      { name: "description", content: "Explore Élara's collections: handcrafted necklaces, earrings, rings and bracelets in gold, diamonds and coloured gemstones." },
      { property: "og:title", content: "Collections — Élara Fine Jewelry" },
      { property: "og:description", content: "Handcrafted necklaces, earrings, rings and bracelets from our Paris atelier." },
    ],
  }),
  component: Collections,
});

const tabs = ["All", "Necklaces", "Earrings", "Rings", "Bracelets"] as const;

function Collections() {
  const { cat } = Route.useSearch();
  const [active, setActive] = useState<(typeof tabs)[number]>(cat ?? "All");
  const { data: products = [], isLoading } = useProducts();

  const list = useMemo(
    () => (active === "All" ? products : products.filter((p) => p.category === active)),
    [active, products],
  );

  return (
    <SiteLayout>
      <section className="pt-16 pb-14 border-b hairline">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 text-center">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">The Collections</div>
          <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance">
            Pieces to keep, pieces to pass on.
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-muted-foreground leading-relaxed">
            Every item is made by hand in our Paris atelier. Prices are inclusive
            of complimentary sizing, a lined leather case, and lifetime care.
          </p>
        </div>
      </section>

      <section className="sticky top-20 md:top-32 z-30 bg-background/85 backdrop-blur-xl border-b hairline">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex flex-wrap gap-2 md:gap-6 justify-center text-[0.7rem] tracking-[0.3em] uppercase">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={`px-4 py-2 transition ${
                active === t
                  ? "text-accent-foreground bg-accent"
                  : "text-foreground/70 hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
            {list.map((p) => (
              <div key={p.id} className="animate-fade">
                <ProductCard p={p} />
              </div>
            ))}
          </div>
          {isLoading && <p className="text-center text-muted-foreground py-20">Loading the collection…</p>}
          {!isLoading && list.length === 0 && (
            <p className="text-center text-muted-foreground py-20">No pieces in this category yet.</p>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
