import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-20 pb-10">
        {/* Newsletter */}
        <div className="text-center max-w-2xl mx-auto pb-16 border-b border-primary-foreground/15">
          <div className="text-[0.65rem] tracking-[0.5em] uppercase text-accent mb-4">
            Le Journal Privé
          </div>
          <h3 className="font-display text-4xl md:text-5xl leading-tight text-balance">
            Whispers from the atelier, sent with care.
          </h3>
          <p className="mt-4 text-primary-foreground/70 text-sm leading-relaxed">
            New collections, private previews, and the stories behind each piece.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              placeholder="Your email"
              className="flex-1 bg-transparent border-b border-primary-foreground/40 focus:border-accent outline-none px-1 py-3 text-sm placeholder:text-primary-foreground/40"
            />
            <button
              type="submit"
              className="text-xs tracking-[0.3em] uppercase px-6 py-3 bg-accent text-accent-foreground hover:bg-accent/85 transition"
            >
              Subscribe
            </button>
          </form>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pt-16">
          <div className="col-span-2">
            <div className="font-display text-3xl tracking-[0.3em]">ÉLARA</div>
            <p className="mt-5 text-sm text-primary-foreground/60 leading-relaxed max-w-sm">
              A house of fine jewelry, quietly crafting heirlooms in Paris since 1974.
              Every piece is made by hand, one at a time.
            </p>
            <div className="mt-6 flex gap-4">
              <a href="#" aria-label="Instagram" className="hover:text-accent transition"><Instagram className="w-4 h-4" /></a>
              <a href="#" aria-label="Facebook" className="hover:text-accent transition"><Facebook className="w-4 h-4" /></a>
              <a href="#" aria-label="Youtube" className="hover:text-accent transition"><Youtube className="w-4 h-4" /></a>
            </div>
          </div>
          <div>
            <div className="text-[0.65rem] tracking-[0.35em] uppercase text-accent mb-5">Maison</div>
            <ul className="space-y-3 text-sm text-primary-foreground/75">
              <li><Link to="/about" className="hover:text-accent transition">Our Story</Link></li>
              <li><Link to="/journal" className="hover:text-accent transition">Journal</Link></li>
              <li><Link to="/appointment" className="hover:text-accent transition">Book Appointment</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition">Contact</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-[0.65rem] tracking-[0.35em] uppercase text-accent mb-5">Care</div>
            <ul className="space-y-3 text-sm text-primary-foreground/75">
              <li><a href="#" className="hover:text-accent transition">Shipping</a></li>
              <li><a href="#" className="hover:text-accent transition">Returns</a></li>
              <li><a href="#" className="hover:text-accent transition">Warranty</a></li>
              <li><a href="#" className="hover:text-accent transition">Sizing Guide</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between gap-4 text-xs text-primary-foreground/50">
          <div>© {new Date().getFullYear()} Élara Fine Jewelry — Paris. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-accent">Privacy</a>
            <a href="#" className="hover:text-accent">Terms</a>
            <a href="#" className="hover:text-accent">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
