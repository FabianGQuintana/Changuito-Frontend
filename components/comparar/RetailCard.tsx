"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import Link from "next/link";
import { useMemo } from "react";
import { PricePopover } from "@/components/comparar/PricePopover";
import type { ReportTarget } from "@/components/comparar/ReportPriceModal";
import { AlertIcon, ChevronDownIcon, MapPinIcon, NavigationIcon, StoreIcon, TrophyIcon } from "@/components/ui/Icons";
import { Freshness } from "@/components/ui/Freshness";
import { ProductThumb } from "@/components/ui/ProductThumb";
import type { Price, Product } from "@/lib/catalogo";
import { directionsUrl, retailAddress } from "@/lib/comercios";
import { linesForRetail, type RetailComparison } from "@/lib/comparacion";
import { formatDistance, formatPrice } from "@/lib/format";
import type { ShoppingListItem } from "@/lib/listas";

export function RetailCard({ comparison: c, rank, items, prices, products, expanded, onToggle, onReport }: {
  comparison: RetailComparison;
  rank: number;
  items: ShoppingListItem[];
  prices: Price[];
  products: Product[];
  expanded: boolean;
  onToggle: () => void;
  onReport: (target: ReportTarget) => void;
}) {
  const { retail } = c;
  const complete = c.availableCount === c.totalCount;
  const panelId = `detalle-${retail.id}`;

  let summary: string;
  if (c.availableCount === 0) summary = "Sin precios para los productos de esta lista";
  else if (!c.comparable) summary = `Le faltan precios de ${c.missing.length} ${c.missing.length === 1 ? "producto" : "productos"}: no entra en el ranking`;
  else if (c.cheapest) summary = complete ? "Es la opción más económica para la lista completa" : "Es la opción más económica con los precios disponibles";
  else if (c.savingsVsMax > 0) summary = `Pagás ${formatPrice(c.savingsVsMax)} menos que en el más caro (${c.savingsPercent.toFixed(0)}%)`;
  else summary = "Es el más caro de la comparación";

  return (
    <Collapsible.Root open={expanded} onOpenChange={onToggle} render={<article />}
      className={`relative overflow-hidden rounded-tarjeta border bg-papel transition-shadow ${
        c.cheapest ? "border-transparent" : "border-linea-fuerte"} ${expanded ? "shadow-[0_10px_24px_rgba(8,90,46,.10)]" : ""}`}>
      <Collapsible.Trigger className="w-full cursor-pointer text-left outline-foco focus-visible:outline-2 focus-visible:-outline-offset-2">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <span className={`grid size-10 shrink-0 place-items-center rounded-control font-titulo text-sm font-extrabold ${
            c.cheapest ? "bg-mostaza text-verde-oscuro" : "bg-hundido text-tinta-suave"}`}>
            {c.cheapest ? <TrophyIcon size={18} /> : rank}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="line-clamp-2 font-titulo text-[17px] font-extrabold">{retail.name}</h3>
              {c.cheapest && <span className="chip chip-marca">Más económico</span>}
              {c.distanceKm != null && (
                <span className="chip chip-acento rounded-full tabular-nums">
                  {formatDistance(c.distanceKm)}
                </span>
              )}
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-meta text-tinta-suave">
              <MapPinIcon size={14} /> {retailAddress(retail)} · {retail.zone}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px]">
              <span className={`rounded-md px-2 py-0.5 font-semibold ${complete ? "bg-tinte-marca text-marca" : "bg-naranja/15 text-alerta"}`}>
                {c.availableCount}/{c.totalCount} con precio
              </span>
              {retail.dataSource && <span className="rounded-md bg-hundido px-2 py-0.5 font-semibold text-tinta-suave">{retail.dataSource}</span>}
              <Freshness iso={c.updatedAt} />
            </div>
          </div>

          <div className="flex items-end justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
            <div className="sm:text-right">
              <p className="font-titulo text-[26px] font-extrabold leading-none tabular-nums text-marca">
                {c.availableCount > 0 ? formatPrice(c.total) : "—"}
              </p>
              <p className="mt-1 text-kicker text-tinta-suave">total estimado</p>
            </div>
            <span className={`grid size-8 place-items-center rounded-full transition-transform duration-300 ${expanded ? "rotate-180 bg-marca/10 text-marca" : "bg-hundido text-tinta-suave"}`}>
              <ChevronDownIcon size={16} />
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-linea-fuerte/70 bg-hundido/40 px-4 py-2.5 text-xs sm:px-5">
          <span className={c.cheapest || c.savingsVsMax > 0 ? "text-marca" : "text-tinta-suave"}>{summary}</span>
          {c.missing.length > 0 && (
            <span className="flex items-center gap-1 font-semibold text-alerta"><AlertIcon size={14} /> {c.missing.length} sin precio</span>
          )}
        </div>
      </Collapsible.Trigger>

      <Collapsible.Panel id={panelId}
        className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <RetailDetail comparison={c} items={items} prices={prices} products={products} onReport={onReport} />
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

function RetailDetail({ comparison: c, items, prices, products, onReport }: {
  comparison: RetailComparison;
  items: ShoppingListItem[];
  prices: Price[];
  products: Product[];
  onReport: (target: ReportTarget) => void;
}) {
  const { retail } = c;
  const lines = useMemo(() => linesForRetail(items, retail.id, prices, products), [items, retail.id, prices, products]);
  const unitPrice = (line: (typeof lines)[number]) =>
    line.price ? (
      <PricePopover price={line.price} retailName={retail.name}
        onReport={() => onReport({ product: line.product, retail, price: line.price! })} />
    ) : (
      <span className="text-alerta">Sin precio</span>
    );
  const link = "flex h-10 items-center gap-1.5 rounded-control border border-linea-fuerte bg-papel px-3 text-meta font-semibold hover:bg-hundido";

  return (
    <div className="border-t border-linea-fuerte p-4 sm:p-5">
      <ul className="flex flex-col divide-y divide-linea-fuerte/70 rounded-control border border-linea-fuerte md:hidden">
        {lines.map((line) => (
          <li key={line.product.id} className="flex items-center gap-2.5 p-3">
            <ProductThumb product={line.product} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-meta font-semibold">{line.product.name}</p>
              <div className="flex flex-wrap items-center gap-x-1 text-kicker text-tinta-suave">
                <span className="tabular-nums">{line.amount} ×</span> {unitPrice(line)}
              </div>
            </div>
            <p className="shrink-0 font-bold tabular-nums">{line.subtotal !== null ? formatPrice(line.subtotal) : "—"}</p>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-control border border-linea-fuerte md:block">
        <table className="w-full text-sm">
          <thead className="bg-hundido text-left text-kicker uppercase tracking-wide text-tinta-suave">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-semibold">Producto</th>
              <th scope="col" className="px-3 py-2.5 text-center font-semibold">Cant.</th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold">Precio unit.</th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.product.id} className={`border-t border-linea-fuerte/70 ${line.price ? "" : "bg-hundido/30"}`}>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2.5">
                    <ProductThumb product={line.product} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold">{line.product.name}</p>
                      <p className="text-kicker text-tinta-suave">{line.product.brand} · {line.product.unitOfMeasurement}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2 text-center tabular-nums">{line.amount}</td>
                <td className="px-3 py-2 text-right">{unitPrice(line)}</td>
                <td className="px-3 py-2 text-right font-bold tabular-nums">{line.subtotal !== null ? formatPrice(line.subtotal) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link href={`/comercios/${retail.id}`} className={link}><StoreIcon size={15} /> Ver comercio y reseñas</Link>
          <a href={directionsUrl(retail)} target="_blank" rel="noreferrer" className={link}><NavigationIcon size={15} /> Cómo llegar</a>
        </div>
        <p className="text-sm font-bold tabular-nums">Total con precios disponibles: {formatPrice(c.total)}</p>
      </div>
    </div>
  );
}
