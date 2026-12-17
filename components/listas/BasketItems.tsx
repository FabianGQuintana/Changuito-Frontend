import { Changuito } from "@/components/auth/Changuito";
import { PlusIcon, TrashIcon } from "@/components/ui/Icons";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import type { Product } from "@/lib/catalogo";
import { formatPrice } from "@/lib/format";

export type BasketEntry = { product: Product; amount: number };

/** Sección "Productos en la lista": encabezado, estado vacío y una fila por producto. */
export function BasketItems({ title, titleId, emptyHint, entries, best, onAmountChange, onRemove, onClear, onAdd }: {
  title: string;
  titleId: string;
  emptyHint: string;
  entries: BasketEntry[];
  /** Mejor precio publicado por producto. */
  best: Record<string, number>;
  onAmountChange: (productId: string, amount: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  /** Abre el buscador en pantallas donde no está a la vista (menos de lg). */
  onAdd: () => void;
}) {
  return (
    <section aria-labelledby={titleId} className="appear tarjeta overflow-hidden p-0 [animation-delay:120ms]">
      <div className="flex items-center justify-between gap-3 border-b border-linea-fuerte px-4 py-3.5">
        <h2 id={titleId} className="flex items-center gap-2 font-titulo text-base font-extrabold">
          {title}
          <span className="rounded-full bg-hundido px-2 py-0.5 text-xs font-semibold text-tinta-suave">{entries.length}</span>
        </h2>
        {entries.length > 0 && (
          <button type="button" onClick={onClear}
            className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2 text-xs font-semibold text-tinta-suave hover:text-alerta">
            <TrashIcon size={15} /> Vaciar lista
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <Changuito state="idle" className="h-auto w-28" />
          <p className="font-bold">Tu changuito está vacío</p>
          <p className="hidden text-sm text-tinta-suave lg:block">{emptyHint}</p>
          <button type="button" onClick={onAdd} className="btn btn-primario mt-2 gap-1.5 lg:hidden">
            <PlusIcon size={16} /> Agregar productos
          </button>
        </div>
      ) : (
        <ul>
          {entries.map(({ product, amount }) => (
            <BasketRow key={product.id} product={product} amount={amount} price={best[product.id]}
              onAmountChange={onAmountChange} onRemove={onRemove} />
          ))}
        </ul>
      )}

      {entries.length > 0 && (
        <div className="border-t border-linea-fuerte p-3 lg:hidden">
          <button type="button" onClick={onAdd} className="btn btn-secundario w-full justify-center gap-1.5 text-marca">
            <PlusIcon size={16} /> Agregar productos
          </button>
        </div>
      )}
    </section>
  );
}

function BasketRow({ product, amount, price, onAmountChange, onRemove }: BasketEntry & {
  price: number | undefined;
  onAmountChange: (productId: string, amount: number) => void;
  onRemove: (productId: string) => void;
}) {
  return (
    <li className="row-in group flex flex-wrap items-center gap-3 border-b border-linea-fuerte/70 px-4 py-3 last:border-0 hover:bg-hundido/40 sm:flex-nowrap sm:gap-4">
      <ProductThumb product={product} />
      <div className="min-w-0 flex-1 basis-[calc(100%-4.5rem)] sm:basis-auto">
        <p className="truncate text-sm font-semibold">{product.name}</p>
        <p className="truncate text-xs text-tinta-suave">{product.brand} · {product.unitOfMeasurement}</p>
        <p className="mt-0.5 text-xs text-marca sm:hidden">{price ? `desde ${formatPrice(price)}` : "Sin precio"}</p>
      </div>
      <div className="hidden w-24 text-right sm:block">
        <p className="text-sm font-medium tabular-nums">{price ? formatPrice(price) : "—"}</p>
        <p className="text-kicker text-tinta-suave">mejor precio</p>
      </div>
      <div className="ml-15 sm:ml-0">
        <QuantityStepper value={amount} onChange={(v) => onAmountChange(product.id, v)} label={`Cantidad de ${product.name}`} />
      </div>
      <div className="ml-auto text-right sm:ml-0 sm:w-24">
        <p className="text-sm font-bold tabular-nums">{price ? formatPrice(price * amount) : "—"}</p>
        <p className="text-kicker text-tinta-suave">subtotal</p>
      </div>
      <button type="button" onClick={() => onRemove(product.id)} aria-label={`Quitar ${product.name}`}
        className="btn btn-fantasma size-10 p-0 text-alerta hover:!bg-hundido md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
        <TrashIcon size={17} />
      </button>
    </li>
  );
}
