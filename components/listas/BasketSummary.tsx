import type { ReactNode } from "react";
import { BasketIcon } from "@/components/ui/Icons";
import { formatPrice, plural } from "@/lib/format";

/** Tarjeta verde con el resumen del changuito: artículos, mejor total y ahorro. */
export function BasketSummary({ label, kicker, units, productCount, total, totalHint, savings, retailsCount, children }: {
  label: string;
  kicker: string;
  units: number;
  productCount: number;
  /** Texto ya formateado: precio, "Sin precios" o "Calculando…". */
  total: string;
  totalHint: string;
  savings: number;
  retailsCount: number;
  children?: ReactNode;
}) {
  return (
    <section aria-label={label}
      className="appear relative overflow-hidden rounded-2xl bg-verde p-6 text-white [animation-delay:60ms]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] [background-size:18px_18px]" />
      <div className="relative flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mostaza">{kicker}</p>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-titulo text-[40px] font-extrabold leading-none tabular-nums">{units}</span>
              <span className="text-sm text-white/75">{units === 1 ? "artículo" : "artículos"} en {plural(productCount, "producto", "productos")}</span>
            </p>
          </div>
          <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-mostaza"><BasketIcon size={22} /></span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0 rounded-control bg-white/[0.08] p-3.5">
            <p className="text-xs uppercase tracking-wide text-white/65">Mejor total estimado</p>
            <p className="mt-1 font-titulo text-xl font-extrabold tabular-nums">{total}</p>
            <p className="truncate text-xs text-white/70">{totalHint}</p>
          </div>
          <div className="min-w-0 rounded-control bg-white/[0.08] p-3.5">
            <p className="text-xs uppercase tracking-wide text-white/65">Ahorro estimado</p>
            <p className="mt-1 font-titulo text-xl font-extrabold tabular-nums text-mostaza">{formatPrice(savings)}</p>
            <p className="text-xs text-white/70">comparando {plural(retailsCount, "comercio", "comercios")}</p>
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}
