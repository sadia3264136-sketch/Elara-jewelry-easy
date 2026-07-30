import necklace from "@/assets/product-necklace.jpg";
import earrings from "@/assets/product-earrings.jpg";
import rings from "@/assets/product-rings.jpg";
import bracelet from "@/assets/product-bracelet.jpg";

export type Product = {
  id: string;
  name: string;
  category: "Necklaces" | "Earrings" | "Rings" | "Bracelets";
  price: number;
  material: string;
  image: string;
  tag?: string;
};

export const products: Product[] = [
  { id: "aurelia-drop", name: "Aurelia Ruby Drop", category: "Necklaces", price: 4200, material: "18k gold · ruby", image: necklace, tag: "New" },
  { id: "celeste-stud", name: "Céleste Solitaire Studs", category: "Earrings", price: 2850, material: "Platinum · diamond", image: earrings },
  { id: "amara-stack", name: "Amara Pearl Stack", category: "Rings", price: 1980, material: "18k gold · pearl · diamond", image: rings, tag: "Signature" },
  { id: "sereine-bangle", name: "Séreine Sapphire Bangle", category: "Bracelets", price: 5400, material: "22k gold · sapphire", image: bracelet },
  { id: "aurelia-drop-2", name: "Petite Aurelia Pendant", category: "Necklaces", price: 1650, material: "18k gold · ruby", image: necklace },
  { id: "celeste-studs-2", name: "Céleste Duo Studs", category: "Earrings", price: 1450, material: "18k gold · pearl", image: earrings, tag: "Loved" },
  { id: "amara-stack-2", name: "Amara Simple Band", category: "Rings", price: 890, material: "18k gold", image: rings },
  { id: "sereine-bangle-2", name: "Séreine Midnight Bangle", category: "Bracelets", price: 3200, material: "18k gold · sapphire", image: bracelet },
];

export const categories = [
  { name: "Necklaces", to: "Necklaces", image: necklace, blurb: "Statements & everyday delicates" },
  { name: "Earrings", to: "Earrings", image: earrings, blurb: "Studs, drops & chandeliers" },
  { name: "Rings", to: "Rings", image: rings, blurb: "Solitaires, bands & stacks" },
  { name: "Bracelets", to: "Bracelets", image: bracelet, blurb: "Bangles, cuffs & chains" },
] as const;
