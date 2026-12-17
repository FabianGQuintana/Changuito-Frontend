import Link from "next/link";
import { ArrowRightIcon, TrendDownIcon } from "@/components/ui/Icons";
import type { RetailComparison } from "@/lib/comparacion";
import { formatPrice } from "@/lib/format";

/** Resumen verde con el comercio más conveniente y cuánto se ahorra frente al más caro. */
export function BestOptionBanner({ cheapest, mostExpensive, savings }: {
  cheapest: RetailComparison;
  mostExpensive: RetailComparison | null;
  savings: number;
}) {
  const partial = cheapest.availableCount < cheapest.totalCount;

  return (
    <section
      aria-label="Mejor opción"
      className="appear relative overflow-hidden rounded-2xl bg-verde p-5 text-white sm:p-6 [animation-delay:60ms]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] [background-size:18px_18px]"
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-control bg-mostaza text-verde-oscuro">
            <TrendDownIcon size={22} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mostaza">
              {partial ? "Mejor opción con los precios disponibles" : "Mejor opción"}
            </p>
            <p className="mt-1 font-titulo text-xl font-extrabold">{cheapest.retail.name}</p>
            <p className="mt-1 text-sm text-white/80">
              {savings > 0 ? (
                <>
                  Ahorrás <strong className="tabular-nums text-mostaza">{formatPrice(savings)}</strong> frente a{" "}
                  {mostExpensive?.retail.name}, el más caro.
                </>
              ) : (
                "Es la opción más conveniente entre los comercios comparados."
              )}
              {partial && ` Tiene precio para ${cheapest.availableCount} de ${cheapest.totalCount} productos.`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:flex-col sm:items-end">
          <div className="sm:text-right">
            <p className="font-titulo text-[30px] font-extrabold leading-none tabular-nums">
              {formatPrice(cheapest.total)}
            </p>
            <p className="text-xs text-white/70">total estimado</p>
          </div>
          <Link
            href={`/comercios/${cheapest.retail.id}`}
            className="flex h-10 items-center gap-1.5 rounded-control border border-white/30 px-3 text-xs font-semibold hover-sobre-marca"
          >
            Ver comercio <ArrowRightIcon size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
