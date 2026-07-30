import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Only this email may perform admin actions. Anyone else with a valid
// Supabase session still gets rejected — being logged in isn't enough.
function assertIsAdmin(email: string | undefined | null) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    throw new Error("ADMIN_EMAIL is not configured on the server.");
  }
  if (!email || email.toLowerCase() !== adminEmail.toLowerCase()) {
    throw new Error("Unauthorized: this account is not the configured admin.");
  }
}

type AddProductInput = {
  name: string;
  category: "Necklaces" | "Earrings" | "Rings" | "Bracelets";
  price: number;
  material?: string;
  description?: string;
  image?: string;
  tag?: string;
};

export const addProductFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: AddProductInput) => input)
  .handler(async ({ data, context }) => {
    assertIsAdmin(context.claims.email as string | undefined);

    const ALLOWED_CATEGORIES = ["Necklaces", "Earrings", "Rings", "Bracelets"];
    if (!data.name?.trim() || !ALLOWED_CATEGORIES.includes(data.category) || !data.price || data.price <= 0) {
      throw new Error("Name, a valid category, and a price above 0 are required.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: product, error } = await supabaseAdmin
      .from("products")
      .insert([
        {
          name: data.name.trim(),
          category: data.category,
          price: data.price,
          material: (data.material || "").trim(),
          description: (data.description || "").trim(),
          image: (data.image || "").trim(),
          tag: (data.tag || "").trim(),
        },
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return product;
  });

export const deleteProductFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    assertIsAdmin(context.claims.email as string | undefined);
    if (!data.id) throw new Error("Missing product id.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });
