import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

const nav = [
  { to: "/", label: "Home" },
  { to: "/collections", label: "Collections" },
  { to: "/journal", label: "Journal" },
  { to: "/about", label: "About" },
  { to: "/appointment", label: "Appointment" },
  { to: "/contact", label: "Contact" },
  { to: "/track", label: "Track Order" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { cart, openCart } = useCart();
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground text-xs tracking-[0.2em] uppercase overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee py-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex shrink-0 gap-12 px-6">
              <span>✦ Complimentary worldwide shipping over $500</span>
              <span>✦ Lifetime craftsmanship guarantee</span>
              <span>✦ Bespoke design consultations available</span>
              <span>✦ Ethically sourced gemstones</span>
            </div>
          ))}
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-background/85 backdrop-blur-xl border-b hairline"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-center justify-between h-20">
            <div className="flex-1 flex items-center gap-6">
              <button
                onClick={() => setOpen(true)}
                className="md:hidden text-foreground"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Search className="w-4 h-4 text-foreground/70 hidden md:block cursor-pointer hover:text-accent transition" />
            </div>

            <Link to="/" className="flex flex-col items-center group">
              <span className="font-display text-3xl md:text-4xl tracking-[0.3em] leading-none">
                ÉLARA
              </span>
              <span className="text-[0.6rem] tracking-[0.5em] text-muted-foreground mt-1">
                FINE JEWELRY · EST 1974
              </span>
            </Link>

            <div className="flex-1 flex items-center justify-end gap-5">
              <button onClick={openCart} className="relative cursor-pointer group" aria-label="Open bag">
                <ShoppingBag className="w-4 h-4 group-hover:text-accent transition" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 text-[0.6rem] bg-accent text-accent-foreground rounded-full w-4 h-4 flex items-center justify-center font-medium">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center justify-center gap-10 pb-4 text-[0.72rem] tracking-[0.35em] uppercase">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="link-underline text-foreground/75 hover:text-foreground transition"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="gold-divider hidden md:block" />
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] md:hidden transition-opacity duration-500 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute left-0 top-0 h-full w-[82%] max-w-sm bg-background shadow-2xl p-8 transition-transform duration-500 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute top-6 right-6"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="font-display text-2xl tracking-[0.3em] mb-10">ÉLARA</div>
          <nav className="flex flex-col gap-6 text-sm tracking-[0.25em] uppercase">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="hover:text-accent transition"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="mt-12 text-xs text-muted-foreground leading-relaxed">
            42 Rue Saint-Honoré<br />
            Paris · London · Dubai
          </div>
        </div>
      </div>
    </>
  );
}
