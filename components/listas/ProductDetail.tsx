"use client";

import { useEffect, useState } from "react";
import { compareAdHocAction } from "@/app/comparar/actions";
import { Freshness } from "@/components/ui/Freshness";
import { PlusIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { ProductThumb } from "@/components/ui/ProductThumb";
import type { Product } from "@/lib/catalogo";
import { formatPrice, plural } from "@/lib/format";

/** Nombre compartido entre la miniatura de la lista y la de la ficha, para que una se transforme en la otra. */
export const PRODUCT_MORPH = "ficha-producto";

type Offer = { retailId: string; name: string; price: number; date: string };
type State = { productId: string; offers: Offer[] } | { productId: string; error: string };

/** Ficha de un producto con su precio en cada comercio, del más barato al más caro. */
export function ProductDetail({ product: selected, onClose, onAdd }: {
  product: Product | null;
  onClose: () => void;
  onAdd: (product: Product) => void;
}) {
  const [state, setState] = useState<State | null>(null);
  // Se conserva el último producto para que la ficha no se vacíe mientras se cierra.
  const [product, setProduct] = useState(selected);
  if (selected && selected !== product) setProduct(selected);
  const productId = selected?.id;

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    void compareAdHocAction([{ productId, amount: 1 }]).then((res) => {
      if (cancelled) return;
      if (!res.ok) return setState({ productId, error: res.error });
      const offers = (res.data?.retails ?? [])
        .flatMap((r) => r.items
          .filter((item) => Number(item.unitPrice) > 0)
          .map((item) => ({ retailId: r.retailId, name: r.retailName, price: Number(item.unitPrice), date: item.priceDate })))
        .sort((a, b) => a.price - b.price);
      setState({ productId, offers });
    });
    return () => { cancelled = true; };
  }, [productId]);

  const current = state && state.productId === productId ? state : null;

  return (
    <Modal open={selected !== null} onClose={onClose} labelledBy="ficha-producto-titulo">
      {product && (
        <>
          <div className="flex items-start gap-3">
            <span style={{ viewTransitionName: PRODUCT_MORPH }}><ProductThumb product={product} /></span>
            <div className="min-w-0">
              <h2 id="ficha-producto-titulo" className="font-titulo text-lg font-extrabold leading-snug">{product.name}</h2>
              <p className="text-sm text-tinta-suave">{product.brand} · {product.unitOfMeasurement}</p>
            </div>
          </div>

          <div className="max-h-[45dvh] overflow-y-auto" aria-busy={!current}>
            {!current ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 4 }, (_, i) => <span key={i} className="esqueleto h-12 rounded-control" />)}
              </div>
            ) : "error" in current ? (
              <p className="text-sm text-alerta">{current.error}</p>
            ) : current.offers.length === 0 ? (
              <p className="text-sm text-tinta-suave">Ningún comercio publicó un precio para este producto.</p>
            ) : (
              <>
              <p className="mb-2 text-meta text-tinta-suave">{plural(current.offers.length, "comercio", "comercios")} de toda la provincia con precio.</p>
              <ol className="divide-y divide-linea-fuerte/70 rounded-control border border-linea-fuerte">
                {current.offers.map((offer) => (
                  <li key={offer.retailId} className={`flex items-center justify-between gap-3 px-3 py-2.5 ${offer.price === current.offers[0].price ? "bg-tinte-marca" : ""}`}>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-meta font-semibold">{offer.name}</p>
                      <Freshness iso={offer.date} />
                    </div>
                    <p className="shrink-0 font-titulo font-extrabold tabular-nums">{formatPrice(offer.price)}</p>
                  </li>
                ))}
              </ol>
              </>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={onClose} className="btn btn-secundario">Cerrar</button>
            <button type="button" onClick={() => { onAdd(product); onClose(); }} className="btn btn-primario gap-1.5">
              <PlusIcon size={16} /> Agregar a la lista
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
