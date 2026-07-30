import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useProduct } from "@/hooks/useProducts";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/shop-types";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$id")({
  component: ProductDetail,
});

function ProductDetail() {
  const { id } = Route.useParams();
  const { data: product, isLoading } = useProduct(id);
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

  return (
    <SiteLayout>
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16 md:py-24">
        <Link to="/collections" className="inline-block text-xs tracking-[0.3em] uppercase link-underline mb-10">
          ← Back to collection
        </Link>

        {isLoading && <p className="text-center text-muted-foreground py-24">Loading…</p>}

        {!isLoading && !product && (
          <div className="text-center py-24">
            <h1 className="font-display text-3xl mb-3">Item not found</h1>
            <p className="text-muted-foreground mb-8">This piece may have been removed from the collection.</p>
            <Link to="/collections" className="inline-block bg-primary text-primary-foreground px-8 py-3 text-xs tracking-[0.3em] uppercase">
              Back to collection
            </Link>
          </div>
        )}

        {!isLoading && product && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
            <div className="aspect-square bg-muted overflow-hidden">
              {product.image ? (
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs uppercase tracking-widest">
                  {product.category}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <div className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground mb-4">{product.category}</div>
              <h1 className="font-display text-4xl mb-3">{product.name}</h1>
              <p className="text-2xl mb-6">{formatPrice(product.price)}</p>
              <p className="text-sm text-muted-foreground mb-2">{product.material}</p>
              <p className="text-muted-foreground leading-relaxed mb-8">{product.description}</p>

              <div className="flex items-center gap-4 mb-8">
                <span className="text-sm text-muted-foreground">Quantity</span>
                <div className="flex items-center gap-3 border rounded-full px-2 py-1">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-8 h-8 text-lg leading-none">
                    &minus;
                  </button>
                  <span className="w-6 text-center">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="w-8 h-8 text-lg leading-none">
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  addToCart(product.id, qty);
                  toast.success(`Added "${product.name}" to your bag.`);
                }}
                className="w-full sm:w-auto bg-primary text-primary-foreground px-10 py-4 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition"
              >
                Add to Bag
              </button>

              <p className="text-xs text-muted-foreground mt-8">
                Handcrafted to order. Reach out for sizing or customization questions before you order.
              </p>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
