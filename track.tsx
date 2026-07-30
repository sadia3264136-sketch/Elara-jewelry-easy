import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { trackOrderFn, submitPaymentProofFn } from "@/lib/functions/orders.functions";
import { formatPrice } from "@/lib/shop-types";
import type { Order } from "@/lib/shop-types";
import { PAYMENT_ACCOUNTS, PAYMENT_METHOD_LABELS } from "@/lib/payment-config";
import { toast } from "sonner";

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const searchSchema = z.object({ code: z.string().optional() });

export const Route = createFileRoute("/track")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [{ title: "Track Your Order — Élara Fine Jewelry" }],
  }),
  component: TrackPage,
});

const STATUSES = ["pending", "confirmed", "shipped", "delivered"] as const;
const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function StatusTimeline({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <div className="mb-8 text-center">
        <span className="inline-block px-4 py-2 rounded-full bg-destructive/10 text-destructive text-sm font-medium border border-destructive/30">
          Order Cancelled
        </span>
      </div>
    );
  }

  const currentIdx = STATUSES.indexOf(status as (typeof STATUSES)[number]);
  return (
    <ol className="flex items-center justify-between mb-8">
      {STATUSES.map((s, i) => {
        const done = i <= currentIdx;
        return (
          <li key={s} className="flex-1 flex flex-col items-center relative">
            {i > 0 && <div className={`absolute top-3 right-1/2 w-full h-0.5 ${done ? "bg-accent" : "bg-border"}`} />}
            <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center ${done ? "bg-accent" : "bg-muted border"}`}>
              {done && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              )}
            </div>
            <span className={`text-xs mt-2 ${done ? "text-accent" : "text-muted-foreground"}`}>{STATUS_LABELS[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}

function TrackPage() {
  const search = Route.useSearch();
  const [code, setCode] = useState(search.code || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);

  async function handleTrack(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setOrder(null);
    if (!code.trim()) {
      setError("Enter your tracking code first.");
      return;
    }
    try {
      const result = await trackOrderFn({ data: { code: code.trim() } });
      setOrder(result as unknown as Order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order not found.");
    }
  }

  async function uploadProof() {
    if (!order || !proofFile) {
      toast.error("Choose a screenshot to upload first.");
      return;
    }
    setUploadingProof(true);
    try {
      const fileBase64 = await readFileAsBase64(proofFile);
      await submitPaymentProofFn({
        data: {
          orderId: order.id,
          trackingCode: order.tracking_code,
          fileBase64,
          fileName: proofFile.name,
          mimeType: proofFile.type,
        },
      });
      toast.success("Screenshot received — we'll confirm your order shortly.");
      setOrder({ ...order, payment_proof_path: "submitted" });
      setProofFile(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload the screenshot. Please try again.");
    } finally {
      setUploadingProof(false);
    }
  }

  return (
    <SiteLayout>
      <div className="max-w-2xl mx-auto px-6 lg:px-10 py-16 md:py-24">
        <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-3 text-center">Élara Fine Jewelry</div>
        <h1 className="font-display text-4xl text-center mb-3">Track Your Order</h1>
        <p className="text-muted-foreground text-sm text-center mb-10">
          Enter the tracking code you received after placing your order via WhatsApp.
        </p>

        <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 mb-10">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            type="text"
            placeholder="e.g. XNYSZ86"
            className="flex-1 border rounded-full px-5 py-3.5 text-sm outline-none focus:border-accent tracking-widest uppercase"
          />
          <button type="submit" className="bg-primary text-primary-foreground px-8 py-3.5 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition">
            Track
          </button>
        </form>

        {error && <div className="text-center text-sm text-destructive mb-10">{error}</div>}

        {order && (
          <div className="border rounded-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Tracking code</p>
                <p className="font-display text-xl tracking-widest">{order.tracking_code}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Placed on</p>
                <p className="text-sm">
                  {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
              </div>
            </div>

            <StatusTimeline status={order.status} />

            {order.payment_method !== "cod" && !order.payment_proof_path && (
              <div className="border rounded-xl p-5 mb-6 space-y-3">
                <p className="text-sm font-medium">Haven't paid yet?</p>
                <p className="text-xs text-muted-foreground">
                  Send {formatPrice(order.subtotal)} via {PAYMENT_METHOD_LABELS[order.payment_method]} to{" "}
                  {PAYMENT_ACCOUNTS[order.payment_method].accountNumber} ({PAYMENT_ACCOUNTS[order.payment_method].accountTitle}), then
                  upload your screenshot here.
                </p>
                <input type="file" accept="image/*" onChange={(e) => setProofFile(e.target.files?.[0] || null)} className="w-full text-sm" />
                <button
                  onClick={uploadProof}
                  disabled={uploadingProof || !proofFile}
                  className="w-full bg-primary text-primary-foreground py-2.5 text-xs tracking-[0.3em] uppercase disabled:opacity-60"
                >
                  {uploadingProof ? "Uploading…" : "Upload Screenshot"}
                </button>
              </div>
            )}

            {order.payment_method !== "cod" && order.payment_proof_path && (
              <div className="border rounded-xl p-4 mb-6 text-center text-xs text-muted-foreground">
                Payment screenshot received — awaiting confirmation.
              </div>
            )}

            <div className="border-t pt-6">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-3">Items</p>
              <ul className="space-y-2 mb-4">
                {(order.items || []).map((item, i) => (
                  <li key={i} className="flex items-center justify-between text-sm">
                    <span>
                      {item.qty}x {item.name}
                    </span>
                    <span className="text-muted-foreground">{formatPrice(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between pt-3 border-t">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="font-display text-lg">{formatPrice(order.subtotal)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
