import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useProducts } from "@/hooks/useProducts";
import { useQueryClient } from "@tanstack/react-query";
import { addProductFn, deleteProductFn } from "@/lib/functions/catalog.functions";
import { listOrdersFn, updateOrderStatusFn } from "@/lib/functions/orders.functions";
import { CATEGORIES, formatPrice } from "@/lib/shop-types";
import type { Category, Order } from "@/lib/shop-types";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Élara Fine Jewelry" }] }),
  component: AdminPage,
});

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (signInError) setError(signInError.message);
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-24">
      <h1 className="font-display text-2xl mb-1">Admin Login</h1>
      <p className="text-sm text-muted-foreground mb-6">Sign in with the admin account to manage the catalog.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
          />
        </div>
        {error && <p className="text-sm text-destructive leading-snug">{error}</p>}
        <div className="flex gap-3 pt-2">
          <Link to="/" className="flex-1 text-center border py-3 rounded-full">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-primary text-primary-foreground py-3 rounded-full text-xs tracking-[0.3em] uppercase disabled:opacity-60"
          >
            {submitting ? "Checking…" : "Log In"}
          </button>
        </div>
      </form>
      <p className="text-xs text-muted-foreground mt-6">
        Don't have an account yet? Create the admin user from Supabase → Authentication → Users, using the email set
        in the <code className="bg-muted px-1 rounded">ADMIN_EMAIL</code> environment variable.
      </p>
    </div>
  );
}

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function Dashboard() {
  const queryClient = useQueryClient();
  const { data: products = [] } = useProducts();
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState({ name: "", category: "" as Category | "", price: "", material: "", image: "", description: "", tag: "" });

  async function loadOrders() {
    try {
      const data = await listOrdersFn();
      setOrders(data as unknown as Order[]);
    } catch (e) {
      // stays empty; admin can retry by reopening the page
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.category || !form.price || Number(form.price) <= 0) {
      toast.error("Fill in the name, category, and a price above $0 to add a piece.");
      return;
    }
    try {
      await addProductFn({
        data: {
          name: form.name,
          category: form.category as Category,
          price: Number(form.price),
          material: form.material,
          description: form.description,
          image: form.image,
          tag: form.tag,
        },
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setForm({ name: "", category: "", price: "", material: "", image: "", description: "", tag: "" });
      toast.success(`"${form.name}" was added to the live catalog.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add the item.");
    }
  }

  async function handleDeleteProduct(id: string, name: string) {
    if (!window.confirm(`Remove "${name}" from the catalog? This can't be undone.`)) return;
    try {
      await deleteProductFn({ data: { id } });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(`"${name}" was removed from the catalog.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove the item.");
    }
  }

  async function handleStatusChange(orderId: string, status: string) {
    try {
      const updated = await updateOrderStatusFn({ data: { id: orderId, status } });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? (updated as unknown as Order) : o)));
      toast.success(`Order ${(updated as any).tracking_code} marked as ${STATUS_LABEL[status]}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update the order.");
      loadOrders();
    }
  }

  function notifyCustomer(order: Order) {
    const digits = order.customer_phone.replace(/[^\d]/g, "");
    const message = `Hi ${order.customer_name}, your Élara Fine Jewelry order (tracking code ${order.tracking_code}) is now: ${STATUS_LABEL[order.status]}.`;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  }

  const activeCategories = new Set(products.map((p) => p.category)).size;

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <div className="text-[0.65rem] tracking-[0.4em] uppercase text-accent mb-2">Élara Fine Jewelry</div>
          <h1 className="font-display text-3xl">Admin Dashboard</h1>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="border px-5 py-2.5 rounded-full text-sm">
            Back to Storefront
          </Link>
          <button
            onClick={() => supabase.auth.signOut()}
            className="border px-5 py-2.5 rounded-full text-sm text-muted-foreground hover:text-destructive"
          >
            Log Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
        <div className="border rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Total Catalog Items</p>
          <p className="font-display text-4xl">{products.length}</p>
        </div>
        <div className="border rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Active Categories</p>
          <p className="font-display text-4xl">
            {activeCategories} / {CATEGORIES.length}
          </p>
        </div>
        <div className="border rounded-2xl p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Store Status</p>
          <p className="font-display text-4xl flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-green-500" />
            Live
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 border rounded-2xl p-6 sm:p-8 h-fit">
          <h2 className="font-display text-2xl mb-1">Add new jewelry</h2>
          <p className="text-sm text-muted-foreground mb-6">Publishes straight to the live catalog customers see.</p>

          <form onSubmit={handleAddProduct} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Item name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                type="text"
                placeholder="e.g. Céleste Diamond Ring"
                className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                  className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Price (USD)</label>
                <input
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  type="number"
                  min="1"
                  step="1"
                  className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Material</label>
              <input
                value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                type="text"
                placeholder="e.g. 18k gold · diamond"
                className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">
                Image URL <span className="normal-case text-muted-foreground/70">(optional)</span>
              </label>
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                type="url"
                placeholder="https://…"
                className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wide text-muted-foreground mb-2">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full border rounded px-4 py-3 text-sm outline-none focus:border-accent resize-none"
              />
            </div>
            <button type="submit" className="w-full bg-primary text-primary-foreground py-3.5 rounded-full text-xs tracking-[0.3em] uppercase">
              Add to Catalog
            </button>
          </form>
        </div>

        <div className="lg:col-span-3 border rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-2xl mb-1">Inventory</h2>
          <p className="text-sm text-muted-foreground mb-6">Every item currently live in the storefront.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground border-b">
                  <th className="pb-3 pr-4 font-medium">Item</th>
                  <th className="pb-3 pr-4 font-medium">Category</th>
                  <th className="pb-3 pr-4 font-medium">Price</th>
                  <th className="pb-3 pr-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2 max-w-xs">{p.description}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-xs uppercase tracking-wide border rounded-full px-2 py-1">{p.category}</span>
                    </td>
                    <td className="py-3 pr-4 font-display">{formatPrice(p.price)}</td>
                    <td className="py-3 pr-2 text-right">
                      <button onClick={() => handleDeleteProduct(p.id, p.name)} className="text-sm text-muted-foreground hover:text-destructive">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <p className="text-center text-muted-foreground text-sm py-12">No items yet — add your first piece.</p>}
          </div>
        </div>
      </div>

      <div className="border rounded-2xl p-6 sm:p-8 mt-8">
        <h2 className="font-display text-2xl mb-1">Orders</h2>
        <p className="text-sm text-muted-foreground mb-6">Orders placed via WhatsApp checkout. Update status as you confirm, ship, and deliver each one.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground border-b">
                <th className="pb-3 pr-4 font-medium">Tracking</th>
                <th className="pb-3 pr-4 font-medium">Customer</th>
                <th className="pb-3 pr-4 font-medium">Items</th>
                <th className="pb-3 pr-4 font-medium">Subtotal</th>
                <th className="pb-3 pr-4 font-medium">Payment</th>
                <th className="pb-3 pr-4 font-medium">Placed</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b">
                  <td className="py-3 pr-4 font-mono text-xs tracking-wider">{o.tracking_code}</td>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{o.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{o.customer_phone}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted-foreground max-w-[220px]">
                    {(o.items || []).map((i) => `${i.qty}x ${i.name}`).join(", ")}
                  </td>
                  <td className="py-3 pr-4 font-display">{formatPrice(o.subtotal)}</td>
                  <td className="py-3 pr-4 text-xs">
                    <p className="capitalize">{o.payment_method}</p>
                    {(o as any).payment_proof_url ? (
                      <a href={(o as any).payment_proof_url} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                        View screenshot
                      </a>
                    ) : o.payment_method !== "cod" ? (
                      <span className="text-muted-foreground">No screenshot yet</span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4 text-sm text-muted-foreground">
                    {new Date(o.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="border rounded px-2 py-1.5 text-xs outline-none focus:border-accent"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-2 text-right">
                    <button onClick={() => notifyCustomer(o)} className="text-xs text-muted-foreground hover:text-accent">
                      Notify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="text-center text-muted-foreground text-sm py-12">No orders yet.</p>}
        </div>
      </div>
    </div>
  );
}

function AdminPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <SiteLayout>
      {session === undefined ? (
        <div className="max-w-sm mx-auto px-6 py-24 text-center text-muted-foreground text-sm">Loading…</div>
      ) : session ? (
        <Dashboard />
      ) : (
        <LoginForm />
      )}
    </SiteLayout>
  );
}
