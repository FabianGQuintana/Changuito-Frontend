"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { SlidingNumber } from "@/components/ui/SlidingNumber";
import type { RetailComparison } from "@/lib/comparacion";
import { formatPrice } from "@/lib/format";

/** El resultado de comparar, como el ticket que cuenta la landing. */
export function SavingsTicket({ cheapest, mostExpensive, savings }: {
  cheapest: RetailComparison;
  mostExpensive: RetailComparison | null;
  savings: number;
}) {
  const partial = cheapest.availableCount < cheapest.totalCount;

  return (
    <section aria-label="Mejor opción" className="appear story-ticket-sombra mx-auto w-full max-w-md [animation-delay:60ms]">
      <div className="story-ticket rounded-t-hoja bg-papel px-6 pt-6 pb-9 font-mono text-sm">
        <p className="text-center text-kicker font-bold uppercase tracking-[0.2em] text-tinta-suave">
          {partial ? "Mejor con los precios disponibles" : "Te conviene comprar en"}
        </p>
        <p className="mt-2 text-center font-titulo text-xl font-extrabold text-balance">{cheapest.retail.name}</p>

        <dl className="mt-4 flex flex-col gap-2 border-y-2 border-dashed border-linea-fuerte py-4">
          <div className="flex items-baseline justify-between gap-3">
            <dt>Productos con precio</dt>
            <dd className="tabular-nums">{cheapest.availableCount} de {cheapest.totalCount}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="font-bold">TOTAL</dt>
            <dd className="text-[28px] font-extrabold leading-none"><SlidingNumber value={formatPrice(cheapest.total)} /></dd>
          </div>
        </dl>

        {savings > 0 ? (
          <p className="mt-4 rounded-control bg-tinte-marca px-3 py-2 text-center font-bold text-marca">
            Ahorrás <SlidingNumber value={formatPrice(savings)} />
            <span className="block text-kicker font-normal">frente a {mostExpensive?.retail.name}, el más caro</span>
          </p>
        ) : (
          <p className="mt-4 text-center text-tinta-suave">Es la opción más conveniente entre los comparados.</p>
        )}

        <Link href={`/comercios/${cheapest.retail.id}`} className="btn btn-secundario mt-4 w-full justify-center gap-1.5 font-sans">
          Ver comercio <ArrowRightIcon size={14} />
        </Link>
      </div>
    </section>
  );
}
