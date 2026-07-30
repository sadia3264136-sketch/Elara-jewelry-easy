import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import craft from "@/assets/craft.jpg";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import boutique from "@/assets/boutique.jpg";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Journal — Élara Fine Jewelry" },
      { name: "description", content: "Stories from the atelier: craftsmanship, gemstone journeys, and the small rituals behind each piece." },
      { property: "og:title", content: "Journal — Élara Fine Jewelry" },
      { property: "og:description", content: "The stories behind the pieces, written from the atelier." },
    ],
  }),
  component: Journal,
});

const posts = [
  { img: craft, cat: "Craft", title: "Forty-two hours of setting: how Séraphine was made", excerpt: "Behind the scenes of our most intricate emerald piece, told by the jeweler who made it.", date: "October 2026" },
  { img: hero1, cat: "Gems", title: "In the mines of Muzo, on the trail of a green fire", excerpt: "A field note from Colombia, where our head buyer selects emeralds one by one.", date: "September 2026" },
  { img: hero2, cat: "Style", title: "How to stack rings without over-thinking it", excerpt: "A gentle guide from the atelier, with the pieces we reach for most often.", date: "August 2026" },
  { img: hero3, cat: "Care", title: "Small rituals: keeping gold happy for a lifetime", excerpt: "The three-minute weekly habit that keeps your Élara looking new for decades.", date: "July 2026" },
  { img: boutique, cat: "House", title: "Fifty years on Rue Saint-Honoré", excerpt: "A love letter to the small room where every piece begins.", date: "June 2026" },
];

function Journal() {
  const [hero, ...rest] = posts;

  return (
    <SiteLayout>
      <section className="pt-20 pb-16 text-center border-b hairline">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">The Journal</div>
          <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance">
            Stories from the atelier.
          </h1>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <article className="group grid md:grid-cols-2 gap-12 items-center mb-24">
            <div className="aspect-[4/3] overflow-hidden">
              <img src={hero.img} alt={hero.title} loading="lazy" className="w-full h-full object-cover zoom-img" />
            </div>
            <div>
              <div className="text-[0.65rem] tracking-[0.4em] uppercase text-accent">{hero.cat} · {hero.date}</div>
              <h2 className="font-display text-4xl md:text-5xl mt-4 leading-tight text-balance">{hero.title}</h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">{hero.excerpt}</p>
              <div className="mt-8 text-xs tracking-[0.3em] uppercase link-underline w-fit">Read the story →</div>
            </div>
          </article>

          <div className="grid md:grid-cols-2 gap-x-10 gap-y-16">
            {rest.map((p) => (
              <article key={p.title} className="group">
                <div className="aspect-[3/2] overflow-hidden">
                  <img src={p.img} alt={p.title} loading="lazy" className="w-full h-full object-cover zoom-img" />
                </div>
                <div className="mt-6">
                  <div className="text-[0.65rem] tracking-[0.4em] uppercase text-accent">{p.cat} · {p.date}</div>
                  <h3 className="font-display text-2xl md:text-3xl mt-3 leading-snug">{p.title}</h3>
                  <p className="mt-3 text-muted-foreground leading-relaxed text-sm">{p.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
