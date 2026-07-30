export type Category = "Necklaces" | "Earrings" | "Rings" | "Bracelets";

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  material: string;
  description: string;
  image: string;
  tag?: string;
  created_at?: string;
};

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type PaymentMethod = "cod" | "jazzcash" | "easypaisa" | "nayapay";

export type Order = {
  id: string;
  tracking_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  items: OrderItem[];
  subtotal: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_proof_path?: string | null;
  payment_proof_url?: string | null;
  created_at: string;
  updated_at: string;
};

export const CATEGORIES: Category[] = ["Necklaces", "Earrings", "Rings", "Bracelets"];

export function formatPrice(n: number): string {
  return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
}
