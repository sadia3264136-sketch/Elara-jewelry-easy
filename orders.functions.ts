import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateTrackingCode } from "./tracking";

function assertIsAdmin(email: string | undefined | null) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    throw new Error("ADMIN_EMAIL is not configured on the server.");
  }
  if (!email || email.toLowerCase() !== adminEmail.toLowerCase()) {
    throw new Error("Unauthorized: this account is not the configured admin.");
  }
}

type CreateOrderInput = {
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  items: Array<{ id: string; name: string; price: number; qty: number }>;
  subtotal: number;
  paymentMethod: "cod" | "jazzcash" | "easypaisa" | "nayapay";
};

function formatOrderEmailBody(order: {
  tracking_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  items: Array<{ name: string; qty: number; price: number }>;
  subtotal: number;
  payment_method: string;
}): string {
  const itemsHtml = (order.items || [])
    .map((i) => `<li>${i.qty}x ${i.name} — $${(i.price * i.qty).toLocaleString()}</li>`)
    .join("");
  return `
    <h2>New order — ${order.tracking_code}</h2>
    <p><strong>Payment method:</strong> ${order.payment_method}</p>
    <p><strong>Customer:</strong> ${order.customer_name} (${order.customer_phone})</p>
    ${order.customer_address ? `<p><strong>Address:</strong> ${order.customer_address}</p>` : ""}
    <ul>${itemsHtml}</ul>
    <p><strong>Subtotal:</strong> $${order.subtotal.toLocaleString()}</p>
  `;
}

// Public — anyone placing an order can call this, no login required.
export const createOrderFn = createServerFn({ method: "POST" })
  .validator((input: CreateOrderInput) => input)
  .handler(async ({ data }) => {
    const name = (data.customerName || "").trim();
    const phone = (data.customerPhone || "").trim();
    const address = (data.customerAddress || "").trim();
    const items = Array.isArray(data.items) ? data.items : [];
    const subtotal = Number(data.subtotal);
    const paymentMethod = ["cod", "jazzcash", "easypaisa", "nayapay"].includes(data.paymentMethod)
      ? data.paymentMethod
      : "cod";

    if (!name || !phone || items.length === 0 || !subtotal || subtotal <= 0) {
      throw new Error("Name, phone, at least one item, and a subtotal are required.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let order: any = null;
    let lastError: { message: string } | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const trackingCode = generateTrackingCode();
      const { data: created, error } = await supabaseAdmin
        .from("orders")
        .insert([
          {
            tracking_code: trackingCode,
            customer_name: name,
            customer_phone: phone,
            customer_address: address,
            items,
            subtotal,
            status: "pending",
            payment_method: paymentMethod,
          },
        ])
        .select()
        .single();

      if (!error) {
        order = created;
        break;
      }
      lastError = error;
      if (!String(error.message).includes("duplicate")) break;
    }

    if (!order) throw new Error(lastError ? lastError.message : "Could not create the order.");

    const { sendAdminEmail } = await import("./email");
    await sendAdminEmail(
      `New order placed — ${order.tracking_code}`,
      formatOrderEmailBody(order)
    );

    return order;
  });

// Public — a customer looks up their own order by tracking code.
export const trackOrderFn = createServerFn({ method: "GET" })
  .validator((input: { code: string }) => input)
  .handler(async ({ data }) => {
    const code = (data.code || "").trim().toUpperCase();
    if (!code) throw new Error("Missing tracking code.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("id, tracking_code, items, subtotal, status, payment_method, payment_proof_path, created_at, updated_at")
      .eq("tracking_code", code)
      .single();

    if (error || !order) {
      throw new Error("No order found for that tracking code. Double-check it and try again.");
    }
    return order;
  });

// Public — but requires the correct tracking code as a light authorization
// check, so a random visitor can't upload a screenshot to someone else's
// order just by guessing/incrementing an id.
type SubmitProofInput = {
  orderId: string;
  trackingCode: string;
  fileBase64: string;
  fileName: string;
  mimeType: string;
};

const MAX_BASE64_LENGTH = 7_000_000; // ~5MB raw file, base64 overhead included

export const submitPaymentProofFn = createServerFn({ method: "POST" })
  .validator((input: SubmitProofInput) => input)
  .handler(async ({ data }) => {
    const { orderId, trackingCode, fileBase64, fileName, mimeType } = data;
    if (!orderId || !trackingCode || !fileBase64) {
      throw new Error("Missing order, tracking code, or file.");
    }
    if (fileBase64.length > MAX_BASE64_LENGTH) {
      throw new Error("That image is too large — please upload a screenshot under 5MB.");
    }
    if (!mimeType?.startsWith("image/")) {
      throw new Error("Please upload an image file (screenshot).");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order, error: findError } = await supabaseAdmin
      .from("orders")
      .select("id, tracking_code, customer_name, customer_phone, subtotal, payment_method")
      .eq("id", orderId)
      .single();

    if (findError || !order || order.tracking_code !== trackingCode.trim().toUpperCase()) {
      throw new Error("Could not verify this order. Check your tracking code and try again.");
    }

    const buffer = Buffer.from(fileBase64, "base64");
    const ext = (fileName.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${order.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("payment-screenshots")
      .upload(path, buffer, { contentType: mimeType, upsert: false });

    if (uploadError) throw new Error(uploadError.message);

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ payment_proof_path: path, updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .select()
      .single();

    if (updateError) throw new Error(updateError.message);

    const { sendAdminEmail } = await import("./email");
    await sendAdminEmail(
      `Payment screenshot received — ${order.tracking_code}`,
      `<h2>Screenshot received for order ${order.tracking_code}</h2>
       <p><strong>Customer:</strong> ${order.customer_name} (${order.customer_phone})</p>
       <p><strong>Payment method:</strong> ${order.payment_method}</p>
       <p><strong>Subtotal:</strong> $${Number(order.subtotal).toLocaleString()}</p>
       <p>Please check the payment and confirm the order in the admin dashboard.</p>`
    );

    return updated;
  });

// Admin only — list every order for the dashboard.
export const listOrdersFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    assertIsAdmin(context.claims.email as string | undefined);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const orders = data || [];
    const withSignedUrls = await Promise.all(
      orders.map(async (o: any) => {
        if (!o.payment_proof_path) return o;
        const { data: signed } = await supabaseAdmin.storage
          .from("payment-screenshots")
          .createSignedUrl(o.payment_proof_path, 3600);
        return { ...o, payment_proof_url: signed?.signedUrl || null };
      })
    );
    return withSignedUrls;
  });

// Admin only — update an order's status.
export const updateOrderStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string; status: string }) => input)
  .handler(async ({ data, context }) => {
    assertIsAdmin(context.claims.email as string | undefined);

    const ALLOWED = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!ALLOWED.includes(data.status)) {
      throw new Error(`Status must be one of: ${ALLOWED.join(", ")}`);
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return order;
  });
