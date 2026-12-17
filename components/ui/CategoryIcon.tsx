import {
  Beef, Carrot, Croissant, CupSoda, Droplets, Milk, PawPrint, Sandwich, ShoppingCart, Snowflake, SprayCan, Wheat,
  type LucideIcon,
} from "lucide-react";
import { categoryKey, type CategoryKey } from "@/lib/catalogo";

const ICONS: Record<CategoryKey, LucideIcon> = {
  almacen: Wheat,
  lacteos: Milk,
  bebidas: CupSoda,
  panaderia: Croissant,
  carniceria: Beef,
  verduleria: Carrot,
  "frutas y verduras": Carrot,
  limpieza: SprayCan,
  perfumeria: Droplets,
  congelados: Snowflake,
  fiambreria: Sandwich,
  mascotas: PawPrint,
};

/** Ícono del rubro; el changuito genérico si no lo conocemos. */
export function CategoryIcon({ name, size = 18, className }: { name?: string | null; size?: number; className?: string }) {
  const key = categoryKey(name);
  const Icon = key ? ICONS[key] : ShoppingCart;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" className={className} />;
}
