import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import craft from "@/assets/craft.jpg";
import boutique from "@/assets/boutique.jpg";
import hero3 from "@/assets/hero-3.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — Élara Fine Jewelry" },
      { name: "description", content: "Since 1974, Élara has quietly handcrafted heirloom jewelry in Paris. Meet the makers behind the maison." },
      { property: "og:title", content: "Our Story — Élara Fine Jewelry" },
      { property: "og:description", content: "A Parisian house of fine jewelry. Fifty years of quiet obsession with the craft." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <SiteLayout>
      <section className="pt-20 pb-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Our Story</div>
          <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance">
            A small house.<br />A long, patient love.
          </h1>
          <div className="gold-divider w-32 mx-auto my-10" />
          <p className="text-lg text-muted-foreground leading-relaxed">
            Élara was founded in 1974 by Camille Roux on the Rue Saint-Honoré,
            in a two-room studio above a florist. Fifty years later, we are
            still small, still on the same street, still working by hand.
          </p>
        </div>
      </section>

      <section className="relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid md:grid-cols-2 gap-16 items-center">
          <div className="aspect-[4/5] overflow-hidden">
            <img src={craft} alt="Jeweler at the workbench" loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-4">The Craft</div>
            <h2 className="font-display text-4xl md:text-5xl leading-tight text-balance">Made by one pair of hands.</h2>
            <div className="gold-divider w-24 my-6" />
            <p className="text-muted-foreground leading-relaxed">
              Each Élara piece is made by a single jeweler from start to finish.
              No assembly lines, no shortcuts. A signet ring takes twenty hours.
              A parure can take five hundred. We take the time it takes.
            </p>
          </div>
        </div>
      </section>

      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid md:grid-cols-2 gap-16 items-center">
          <div className="order-2 md:order-1">
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-4">Our Values</div>
            <h2 className="font-display text-4xl md:text-5xl leading-tight text-balance">Sourced with care, always.</h2>
            <div className="gold-divider w-24 my-6" />
            <ul className="space-y-6 text-muted-foreground leading-relaxed">
              <li><strong className="text-foreground">Traceable gems.</strong> Every stone comes with its origin story. We visit the mines when we can.</li>
              <li><strong className="text-foreground">Recycled gold.</strong> Our metals are 100% recycled since 2011, refined in Lyon.</li>
              <li><strong className="text-foreground">Fair studios.</strong> Our jewelers are paid a proper salary, work regular hours, and share in the house.</li>
              <li><strong className="text-foreground">Lifetime care.</strong> Bring any Élara piece back, at any time, for polishing and repair.</li>
            </ul>
          </div>
          <div className="order-1 md:order-2 aspect-[4/5] overflow-hidden">
            <img src={hero3} alt="Model wearing Élara rings" loading="lazy" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24 bg-secondary/40">
        <div className="max-w-4xl mx-auto px-6 text-center mb-16">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-3">Milestones</div>
          <h2 className="font-display text-4xl md:text-5xl">Fifty years, told briefly</h2>
        </div>
        <div className="max-w-3xl mx-auto px-6">
          <ol className="relative border-l border-accent/40 space-y-12 pl-8">
            {[
              ["1974", "Camille Roux opens the atelier above a florist on Rue Saint-Honoré."],
              ["1989", "The Aurelia collection is introduced; still our most beloved silhouette."],
              ["2003", "London flagship opens on Mount Street, cased in walnut and brass."],
              ["2011", "The maison commits to 100% recycled precious metals."],
              ["2019", "Dubai boutique opens; our first bespoke atelier outside of Europe."],
              ["2024", "Fifty years, twenty-four jewelers, one very small house."],
            ].map(([y, t]) => (
              <li key={y} className="relative">
                <span className="absolute -left-[42px] top-1 w-3 h-3 rounded-full bg-accent" />
                <div className="font-display text-3xl text-accent">{y}</div>
                <p className="mt-2 text-muted-foreground leading-relaxed">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <img src={boutique} alt="Boutique interior" loading="lazy" className="absolute inset-0 w-full h-full object-cover animate-ken" />
        <div className="absolute inset-0 bg-primary/50" />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-primary-foreground px-6">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Come Visit</div>
          <h2 className="font-display text-4xl md:text-6xl text-balance">The door is always open.</h2>
        </div>
      </section>
    </SiteLayout>
  );
}
