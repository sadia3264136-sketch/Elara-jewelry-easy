import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { HeroSlider } from "@/components/site/HeroSlider";
import { ProductCard } from "@/components/site/ProductCard";
import { categories } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";
import craft from "@/assets/craft.jpg";
import boutique from "@/assets/boutique.jpg";
import hero2 from "@/assets/hero-2.jpg";
import { Award, Gem, HandHeart, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Élara Fine Jewelry — Handcrafted Heirlooms Since 1974" },
      { name: "description", content: "A Parisian house of fine jewelry. Discover handcrafted necklaces, earrings, rings and bracelets in gold, diamond and coloured gemstones." },
      { property: "og:title", content: "Élara Fine Jewelry — Handcrafted Heirlooms" },
      { property: "og:description", content: "Handcrafted in Paris since 1974. Necklaces, earrings, rings and bracelets made to be worn for a lifetime." },
    ],
  }),
  component: Home,
});

function Home() {
  const { data: products = [] } = useProducts();
  return (
    <SiteLayout>
      <HeroSlider />

      {/* Trust bar */}
      <section className="border-b hairline bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: Gem, t: "Ethically Sourced", s: "Traceable stones" },
            { icon: HandHeart, t: "Handcrafted", s: "In our Paris atelier" },
            { icon: Award, t: "Lifetime Care", s: "Free polishing & repair" },
            { icon: Sparkles, t: "Made to Order", s: "Bespoke commissions" },
          ].map(({ icon: Icon, t, s }) => (
            <div key={t} className="flex flex-col items-center gap-2">
              <Icon className="w-5 h-5 text-accent" strokeWidth={1.2} />
              <div className="text-xs tracking-[0.25em] uppercase">{t}</div>
              <div className="text-xs text-muted-foreground">{s}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Intro */}
      <section className="py-28 md:py-40">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">The House of Élara</div>
          <h2 className="font-display text-4xl md:text-6xl leading-[1.1] text-balance">
            Fifty years of quiet obsession with the way a stone catches the light.
          </h2>
          <div className="gold-divider w-32 mx-auto my-10" />
          <p className="text-muted-foreground leading-relaxed text-lg">
            Every Élara piece begins as a sketch on the atelier's marble table
            and ends in a lined leather box, ready to be handed down. Nothing in
            between is rushed.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="pb-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex items-end justify-between mb-14">
            <div>
              <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-3">Explore</div>
              <h2 className="font-display text-4xl md:text-5xl">The Collections</h2>
            </div>
            <Link to="/collections" className="hidden md:inline-block text-xs tracking-[0.3em] uppercase link-underline">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {categories.map((c) => (
              <Link
                key={c.name}
                to="/collections"
                search={{ cat: c.to }}
                className="group block relative aspect-[3/4] overflow-hidden bg-muted card-luxe"
              >
                <img src={c.image} alt={c.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover zoom-img" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-primary-foreground">
                  <h3 className="font-display text-3xl">{c.name}</h3>
                  <div className="text-xs text-primary-foreground/75 mt-1">{c.blurb}</div>
                  <div className="mt-4 text-[0.65rem] tracking-[0.4em] uppercase text-accent">Shop —</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured with image split */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid md:grid-cols-2 gap-16 items-center">
          <div className="relative aspect-[4/5] overflow-hidden">
            <img src={hero2} alt="Séraphine chandelier earrings" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Featured Piece</div>
            <h2 className="font-display text-5xl md:text-6xl leading-[1.05] text-balance">
              Séraphine — a chandelier for the quietest evenings.
            </h2>
            <div className="gold-divider w-24 my-8" />
            <p className="text-muted-foreground leading-relaxed">
              Six Colombian emeralds, hand-selected in Bogotá, cradled in filigree
              22k gold. The frame took our head jeweler forty-two hours of setting.
              Only twelve pairs will be made this year.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-6 text-sm">
              <div>
                <dt className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground mb-1">Metal</dt>
                <dd>22k yellow gold</dd>
              </div>
              <div>
                <dt className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground mb-1">Gemstones</dt>
                <dd>Emerald · diamond</dd>
              </div>
              <div>
                <dt className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground mb-1">Hours of craft</dt>
                <dd>240 +</dd>
              </div>
              <div>
                <dt className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground mb-1">Edition</dt>
                <dd>12 pairs · numbered</dd>
              </div>
            </dl>
            <div className="mt-10 flex flex-wrap gap-6 items-center">
              <Link to="/collections" className="bg-primary text-primary-foreground px-8 py-4 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition">
                Enquire
              </Link>
              <Link to="/appointment" className="text-xs tracking-[0.3em] uppercase link-underline">
                Private viewing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Best sellers */}
      <section className="py-28 md:py-40">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="text-center mb-16">
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-3">Most Loved</div>
            <h2 className="font-display text-4xl md:text-5xl">A few of our favourites</h2>
            <div className="gold-divider w-24 mx-auto mt-8" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <div className="text-center mt-16">
            <Link to="/collections" className="inline-block border border-foreground/30 hover:border-accent hover:text-accent px-10 py-4 text-xs tracking-[0.3em] uppercase transition">
              Discover all pieces
            </Link>
          </div>
        </div>
      </section>

      {/* Craft parallax */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[520px]">
            <img src={craft} alt="Jeweler at work in the atelier" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-90" />
          </div>
          <div className="p-10 md:p-20 flex flex-col justify-center">
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Inside the Atelier</div>
            <h2 className="font-display text-5xl md:text-6xl leading-[1.05] text-balance">
              Slow hands. Quiet rooms.
            </h2>
            <div className="gold-divider w-24 my-8" />
            <p className="text-primary-foreground/75 leading-relaxed">
              Our jewelers work in daylight only, using the same techniques the
              house was founded on: hand-forging, granulation, and micro-pavé
              set under a loupe. One piece, one pair of hands, from beginning
              to end.
            </p>
            <Link to="/about" className="mt-10 inline-block text-xs tracking-[0.3em] uppercase text-accent link-underline w-fit">
              Meet the makers
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-28 md:py-40">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="text-center mb-16">
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-3">Kind Words</div>
            <h2 className="font-display text-4xl md:text-5xl">From those who wear us</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { q: "I opened the box and I actually cried. It's the piece I've been quietly imagining for years.", n: "— Amélie R., Paris" },
              { q: "You can feel the hours in the weight of it. Élara doesn't make jewelry, they make weather.", n: "— Yuki T., Tokyo" },
              { q: "My grandmother wore Élara. Now my daughter does. Three generations in one small box.", n: "— Sophia B., Milan" },
            ].map((t) => (
              <blockquote key={t.n} className="text-center">
                <div className="text-accent text-3xl leading-none mb-4 font-display">“</div>
                <p className="font-display text-2xl leading-snug text-balance">{t.q}</p>
                <footer className="mt-6 text-xs tracking-[0.3em] uppercase text-muted-foreground">{t.n}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Boutique */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <img src={boutique} alt="Élara Paris boutique" loading="lazy" className="absolute inset-0 w-full h-full object-cover animate-ken" />
        <div className="absolute inset-0 bg-primary/50" />
        <div className="relative h-full max-w-4xl mx-auto px-6 flex flex-col items-center justify-center text-center text-primary-foreground">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Visit Us</div>
          <h2 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance">
            Paris · London · Dubai
          </h2>
          <p className="mt-6 max-w-xl text-primary-foreground/80 leading-relaxed">
            Every Élara boutique is a small, calm room. Come in for tea, try
            things on for hours, and leave with the piece — or without it, we
            don't mind either way.
          </p>
          <Link to="/appointment" className="mt-10 bg-accent text-accent-foreground px-10 py-4 text-xs tracking-[0.3em] uppercase hover:bg-primary-foreground hover:text-primary transition">
            Book a private appointment
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
