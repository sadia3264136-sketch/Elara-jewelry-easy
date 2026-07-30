import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/hooks/useProducts";
import { formatPrice } from "@/lib/shop-types";
import type { Order } from "@/lib/shop-types";
import { createOrderFn, submitPaymentProofFn } from "@/lib/functions/orders.functions";
import { PAYMENT_ACCOUNTS, PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/payment-config";
import { toast } from "sonner";

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function CartDrawer() {
  const { cart, isOpen, closeCart, changeQty, removeFromCart, clearCart } = useCart();
  const { data: products = [] } = useProducts();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [placing, setPlacing] = useState(false);

  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofSubmitted, setProofSubmitted] = useState(false);

  const items = cart
    .map((c) => ({ ...c, product: products.find((p) => p.id === c.id) }))
    .filter((c): c is typeof c & { product: NonNullable<(typeof c)["product"]> } => !!c.product);

  const subtotal = items.reduce((sum, { product, qty }) => sum + product.price * qty, 0);

  function resetForNextOrder() {
    setPlacedOrder(null);
    setProofFile(null);
    setProofSubmitted(false);
    setName("");
    setPhone("");
    setAddress("");
    setPaymentMethod("cod");
  }

  async function placeOrder() {
    if (items.length === 0) {
      toast.error("Your bag is empty — add a piece before placing an order.");
      return;
    }
    if (!name.trim() || !phone.trim()) {
      toast.error("Please add your name and phone number so we can confirm your order.");
      return;
    }

    const waTab = WHATSAPP_NUMBER ? window.open("", "_blank", "noopener") : null;

    setPlacing(true);
    let order: Order | null = null;
    try {
      order = (await createOrderFn({
        data: {
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerAddress: address.trim(),
          items: items.map(({ product, qty }) => ({ id: product.id, name: product.name, price: product.price, qty })),
          subtotal,
          paymentMethod,
        },
      })) as unknown as Order;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not place the order. Please try again.");
      setPlacing(false);
      if (waTab) waTab.close();
      return;
    }
    setPlacing(false);

    if (WHATSAPP_NUMBER && waTab) {
      const lines = items.map(({ product, qty }) => `${qty}x ${product.name} — ${formatPrice(product.price * qty)}`);
      const messageParts = [
        "New order from Élara Fine Jewelry website:",
        "",
        ...lines,
        "",
        `Subtotal: ${formatPrice(subtotal)}`,
        "",
        `Payment method: ${PAYMENT_METHOD_LABELS[paymentMethod]}`,
        `Tracking code: ${order.tracking_code}`,
        "",
        `Name: ${name.trim()}`,
        `Phone: ${phone.trim()}`,
      ];
      if (address.trim()) messageParts.push(`Address: ${address.trim()}`);
      waTab.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageParts.join("\n"))}`;
    }

    clearCart();
    setPlacedOrder(order);
    toast.success(`Order placed — your tracking code is ${order.tracking_code}.`);
  }

  async function uploadProof() {
    if (!placedOrder || !proofFile) {
      toast.error("Choose a screenshot to upload first.");
      return;
    }
    setUploadingProof(true);
    try {
      const fileBase64 = await readFileAsBase64(proofFile);
      await submitPaymentProofFn({
        data: {
          orderId: placedOrder.id,
          trackingCode: placedOrder.tracking_code,
          fileBase64,
          fileName: proofFile.name,
          mimeType: proofFile.type,
        },
      });
      setProofSubmitted(true);
      toast.success("Screenshot received — we'll confirm your order shortly.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not upload the screenshot. Please try again.");
    } finally {
      setUploadingProof(false);
    }
  }

  const account = paymentMethod !== "cod" ? PAYMENT_ACCOUNTS[paymentMethod] : null;

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          closeCart();
          if (placedOrder) resetForNextOrder();
        }
      }}
    >
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b hairline">
          <SheetTitle className="font-display text-2xl tracking-wide">{placedOrder ? "Order Placed" : "Your Bag"}</SheetTitle>
        </SheetHeader>

        {placedOrder ? (
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            <div className="border rounded-2xl p-5">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Tracking code</p>
              <p className="font-display text-xl tracking-widest">{placedOrder.tracking_code}</p>
              <p className="text-sm text-muted-foreground mt-3">
                Save this code to check your order status anytime on the Track Order page.
              </p>
            </div>

            {account && !proofSubmitted && (
              <div className="border rounded-2xl p-5 space-y-4">
                <p className="text-sm font-medium">Pay via {account.label}</p>
                <p className="text-sm text-muted-foreground">Send {formatPrice(subtotal)} to:</p>
                <div className="bg-muted/50 rounded p-3 text-sm">
                  <p>
                    <span className="text-muted-foreground">Account title:</span> {account.accountTitle}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Number:</span> {account.accountNumber}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  After paying, upload a screenshot of the payment below so we can confirm your order.
                </p>
                <input type="file" accept="image/*" onChange={(e) => setProofFile(e.target.files?.[0] || null)} className="w-full text-sm" />
                <button
                  onClick={uploadProof}
                  disabled={uploadingProof || !proofFile}
                  className="w-full bg-primary text-primary-foreground py-3 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition disabled:opacity-60"
                >
                  {uploadingProof ? "Uploading…" : "Upload Screenshot"}
                </button>
              </div>
            )}

            {proofSubmitted && (
              <div className="border rounded-2xl p-5 text-sm text-center text-muted-foreground">
                Screenshot received — we'll confirm your order shortly.
              </div>
            )}

            <button onClick={resetForNextOrder} className="w-full border py-3 text-xs tracking-[0.3em] uppercase">
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              {items.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-16">Your bag is empty — start adding pieces you love.</p>
              ) : (
                <ul className="divide-y">
                  {items.map(({ product, qty }) => (
                    <li key={product.id} className="flex gap-3 py-4">
                      <div className="w-16 h-16 rounded bg-muted overflow-hidden shrink-0">
                        {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-base leading-snug truncate">{product.name}</p>
                          <button onClick={() => removeFromCart(product.id)} className="text-muted-foreground hover:text-accent shrink-0 text-xs">
                            Remove
                          </button>
                        </div>
                        <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground mt-0.5">{product.category}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 border rounded-full px-1">
                            <button onClick={() => changeQty(product.id, -1)} className="w-6 h-6 leading-none">
                              &minus;
                            </button>
                            <span className="text-sm w-4 text-center">{qty}</span>
                            <button onClick={() => changeQty(product.id, 1)} className="w-6 h-6 leading-none">
                              +
                            </button>
                          </div>
                          <span className="text-sm font-medium">{formatPrice(product.price * qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="px-6 py-6 border-t hairline space-y-4">
              <div className="space-y-2">
                <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">Delivery details</p>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  type="text"
                  placeholder="Full name"
                  className="w-full bg-muted/50 border rounded px-3 py-2 text-sm outline-none focus:border-accent"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  placeholder="Phone number"
                  className="w-full bg-muted/50 border rounded px-3 py-2 text-sm outline-none focus:border-accent"
                />
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  placeholder="Delivery address (optional)"
                  className="w-full bg-muted/50 border rounded px-3 py-2 text-sm outline-none focus:border-accent resize-none"
                />
              </div>

              <div className="space-y-2">
                <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">Payment method</p>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`border rounded px-3 py-2 text-xs text-left transition ${
                        paymentMethod === method ? "border-accent bg-accent/10" : ""
                      }`}
                    >
                      {PAYMENT_METHOD_LABELS[method]}
                    </button>
                  ))}
                </div>
              </div>

              {account && (
                <div className="bg-muted/50 rounded p-3 text-xs text-muted-foreground">
                  You'll see {account.label} account details and can upload your payment screenshot right after placing the order.
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="font-display text-xl">{formatPrice(subtotal)}</span>
              </div>
              <button
                onClick={placeOrder}
                disabled={placing}
                className="w-full bg-primary text-primary-foreground py-3 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition disabled:opacity-60"
              >
                {placing ? "Placing order…" : "Place Order"}
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
