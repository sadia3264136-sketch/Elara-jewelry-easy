import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/shop-types";
import { formatPrice } from "@/lib/shop-types";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

export function ProductCard({ p }: { p: Product }) {
  const { addToCart } = useCart();

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    addToCart(p.id, 1);
    toast.success(`Added "${p.name}" to your bag.`);
  }

  return (
    <Link to="/product/$id" params={{ id: p.id }} className="group cursor-pointer block">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {p.image ? (
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover zoom-img"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-xs uppercase tracking-widest">
            {p.category}
          </div>
        )}
        {p.tag && (
          <span className="absolute top-4 left-4 bg-background/90 backdrop-blur text-[0.6rem] tracking-[0.3em] uppercase px-3 py-1.5">
            {p.tag}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
          <button
            onClick={handleAdd}
            className="w-full bg-primary text-primary-foreground py-3 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition"
          >
            Add to Bag
          </button>
        </div>
      </div>
      <div className="mt-5 text-center">
        <div className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">
          {p.category}
        </div>
        <h3 className="mt-2 font-display text-xl">{p.name}</h3>
        <div className="mt-1 text-xs text-muted-foreground">{p.material}</div>
        <div className="mt-3 text-sm tracking-wider">{formatPrice(p.price)}</div>
      </div>
    </Link>
  );
}
