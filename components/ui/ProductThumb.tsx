import { CategoryIcon } from "@/components/ui/CategoryIcon";
import type { Product } from "@/lib/catalogo";

/** Imagen del producto o, si no tiene, el ícono de su categoría. */
export function ProductThumb({ product, size = "md" }: { product: Product; size?: "sm" | "md" }) {
  const box = size === "sm" ? "size-9 rounded-control" : "size-12 rounded-control";
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center overflow-hidden border border-linea-fuerte bg-hundido text-tinta-suave ${box}`}>
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- las imágenes vienen de dominios externos variables
        <img src={product.image} alt="" className="size-full object-cover" />
      ) : (
        <CategoryIcon name={product.categoryName ?? product.categoryId} size={size === "sm" ? 17 : 22} />
      )}
    </span>
  );
}
