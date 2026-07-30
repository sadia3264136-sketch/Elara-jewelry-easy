import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import hero3 from "@/assets/hero-3.jpg";

export const Route = createFileRoute("/appointment")({
  head: () => ({
    meta: [
      { title: "Book an Appointment — Élara Fine Jewelry" },
      { name: "description", content: "Book a private viewing at our Paris, London or Dubai boutique, or begin a bespoke commission with our atelier." },
      { property: "og:title", content: "Book an Appointment — Élara Fine Jewelry" },
      { property: "og:description", content: "Private viewings and bespoke commissions with the Élara atelier." },
    ],
  }),
  component: Appointment,
});

function Appointment() {
  const [sent, setSent] = useState(false);

  return (
    <SiteLayout>
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <img src={hero3} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px]" />
        <div className="relative max-w-6xl mx-auto px-6 lg:px-10 py-24 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Private Viewing</div>
            <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance">
              An hour, just for you.
            </h1>
            <div className="gold-divider w-24 my-8" />
            <p className="text-muted-foreground leading-relaxed max-w-md">
              Come in for tea, try on pieces in daylight, and speak with a jeweler
              about a bespoke commission. There is no obligation, ever.
            </p>
          </div>

          <div className="bg-background/95 backdrop-blur border border-accent/20 shadow-luxe p-8 md:p-10">
            {sent ? (
              <div className="text-center py-8 animate-fade">
                <div className="font-display text-3xl">Merci.</div>
                <p className="mt-3 text-muted-foreground text-sm">
                  A member of the atelier will confirm your appointment within one working day.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-5"
              >
                <h2 className="font-display text-2xl mb-4">Reserve your visit</h2>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="First name" />
                  <Input label="Last name" />
                </div>
                <Input label="Email" type="email" />
                <Input label="Telephone" type="tel" />
                <div>
                  <label className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">Boutique</label>
                  <select required className="mt-2 w-full bg-transparent border-b border-input focus:border-accent outline-none py-2 text-sm">
                    <option>Paris — Rue Saint-Honoré</option>
                    <option>London — Mount Street</option>
                    <option>Dubai — Fashion Avenue</option>
                    <option>Virtual consultation</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Preferred date" type="date" />
                  <Input label="Time" type="time" />
                </div>
                <div>
                  <label className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">Notes to the atelier</label>
                  <textarea rows={3} className="mt-2 w-full bg-transparent border-b border-input focus:border-accent outline-none py-2 text-sm resize-none" />
                </div>
                <button className="w-full bg-primary text-primary-foreground py-4 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition">
                  Request appointment
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function Input({ label, type = "text" }: { label: string; type?: string }) {
  return (
    <div>
      <label className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">{label}</label>
      <input required type={type} className="mt-2 w-full bg-transparent border-b border-input focus:border-accent outline-none py-2 text-sm" />
    </div>
  );
}
