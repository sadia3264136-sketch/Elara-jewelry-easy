import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";

const slides = [
  {
    img: hero1,
    kicker: "Autumn Collection 2026",
    title: "Woven in light,\nkept for a lifetime.",
    sub: "The Aurelia diamond parure, hand-set over 240 hours in our Paris atelier.",
    cta: "Discover Aurelia",
    to: "/collections",
  },
  {
    img: hero2,
    kicker: "House Signature",
    title: "Emeralds of the\nOld World.",
    sub: "Colombian emeralds cradled in 22k yellow gold — the Séraphine chandeliers.",
    cta: "View the pieces",
    to: "/collections",
  },
  {
    img: hero3,
    kicker: "Everyday Fine",
    title: "Little things,\nworn every day.",
    sub: "Stacking rings and pearl duos designed to become part of you.",
    cta: "Shop essentials",
    to: "/collections",
  },
] as const;

export function HeroSlider() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative h-[92vh] min-h-[640px] overflow-hidden bg-primary">
      {slides.map((s, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
            idx === i ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={idx !== i}
        >
          <img
            src={s.img}
            alt=""
            width={1920}
            height={1200}
            className={`absolute inset-0 w-full h-full object-cover ${idx === i ? "animate-ken" : ""}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/20 to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 lg:px-10 flex items-end pb-24 md:pb-32">
        <div key={i} className="max-w-2xl text-primary-foreground animate-reveal">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6 flex items-center gap-4">
            <span className="h-px w-10 bg-accent" />
            {slides[i].kicker}
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[1.02] whitespace-pre-line text-balance">
            {slides[i].title}
          </h1>
          <p className="mt-6 text-base md:text-lg text-primary-foreground/80 max-w-lg leading-relaxed">
            {slides[i].sub}
          </p>
          <div className="mt-10 flex flex-wrap gap-4 items-center">
            <Link
              to={slides[i].to}
              className="group inline-flex items-center gap-3 bg-accent text-accent-foreground px-8 py-4 text-xs tracking-[0.3em] uppercase hover:bg-accent/85 transition"
            >
              {slides[i].cta}
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link
              to="/appointment"
              className="text-xs tracking-[0.3em] uppercase text-primary-foreground/90 link-underline"
            >
              Book a private viewing
            </Link>
          </div>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-8 right-8 z-10 flex gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-[2px] transition-all duration-500 ${
              idx === i ? "w-12 bg-accent" : "w-6 bg-primary-foreground/40"
            }`}
          />
        ))}
      </div>

      {/* Corner meta */}
      <div className="absolute bottom-8 left-6 lg:left-10 z-10 text-primary-foreground/60 text-[0.65rem] tracking-[0.4em] uppercase hidden md:block">
        0{i + 1} <span className="mx-2">—</span> 0{slides.length}
      </div>
    </section>
  );
}
