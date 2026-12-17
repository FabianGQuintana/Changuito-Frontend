"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { Changuito } from "@/components/auth/Changuito";
import { ComparisonResults, type CompareMode } from "@/components/comparar/ComparisonResults";
import { RadiusFilterBar } from "@/components/comparar/RadiusFilterBar";
import { ReportPriceModal, type ReportTarget } from "@/components/comparar/ReportPriceModal";
import { SavingsTicket } from "@/components/comparar/SavingsTicket";
import { AlertIcon, ArrowLeftIcon, PlusIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { useGeolocation } from "@/hooks/useGeolocation";
import type { Product } from "@/lib/catalogo";
import { DEFAULT_ORIGIN, type Retail } from "@/lib/comercios";
import {
  DEFAULT_RADIUS_KM,
  filterComparisonsByRadius,
  fromBackendComparison,
  type BackendComparisonResult,
} from "@/lib/comparacion";
import { formatRelativeDate, plural } from "@/lib/format";
import type { ShoppingListDetail } from "@/lib/listas";

export function CompareView({ list, comparison, products, retails }: {
  list: ShoppingListDetail;
  comparison: BackendComparisonResult | null;
  products: Product[];
  retails: Retail[];
}) {
  const geo = useGeolocation();
  const [mode, setMode] = useState<CompareMode>("comercio");
  const [radiusKm, setRadiusKm] = useState<number | null>(DEFAULT_RADIUS_KM);
  const [report, setReport] = useState<ReportTarget | null>(null);
  const showToast = useToast();

  const origin = geo.coords ?? DEFAULT_ORIGIN;
  const { comparisons: allComparisons, prices, warnings } = useMemo(
    () => fromBackendComparison(comparison, retails, products),
    [comparison, retails, products],
  );
  const { comparisons, hiddenCount } = useMemo(
    () => filterComparisonsByRadius(allComparisons, origin, radiusKm),
    [allComparisons, origin, radiusKm],
  );
  const cheapest = comparisons.find((c) => c.cheapest) ?? null;
  const mostExpensive = comparisons.filter((c) => c.comparable).reduce<typeof cheapest>((acc, c) => (!acc || c.total > acc.total ? c : acc), null);
  const savings = cheapest && mostExpensive ? mostExpensive.total - cheapest.total : 0;
  const [expanded, setExpanded] = useState<string | null>(cheapest?.retail.id ?? null);

  const backLink = (
    <Link href={`/listas/${list.id}`} transitionTypes={["nav-back"]} className="flex w-fit items-center gap-1.5 text-sm font-medium text-tinta-suave hover:text-marca">
      <ArrowLeftIcon size={16} /> Volver a la lista
    </Link>
  );

  if (list.items.length === 0) {
    return (
      <>
        {backLink}
        <div className="appear flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-linea-vacio bg-papel px-6 py-10 text-center">
          <Changuito state="idle" className="h-auto w-32" />
          <p className="text-[17px] font-bold">Todavía no hay productos para comparar</p>
          <p className="text-sm text-tinta-suave">Agregá productos a la lista y volvé para ver cuánto gastarías en cada comercio.</p>
          <Link href={`/listas/${list.id}`}
            className="btn btn-primario mt-2 gap-1.5">
            <PlusIcon size={16} /> Agregar productos
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="appear flex flex-col gap-3">
        {backLink}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-titulo text-[32px] font-extrabold leading-tight">Comparación de precios</h1>
              <span className="rounded-md bg-marca/10 px-2 py-1 text-xs font-semibold text-marca">{list.nameList}</span>
            </div>
            <p className="mt-1 text-sm text-tinta-suave">
              {plural(list.items.length, "producto", "productos")} · {plural(retails.length, "comercio", "comercios")} · lista editada{" "}
              <span suppressHydrationWarning>{formatRelativeDate(list.lastModifiedAt)}</span>
            </p>
          </div>
        </div>
      </div>

      <RadiusFilterBar
        radiusKm={radiusKm}
        onRadiusChange={setRadiusKm}
        usingUserLocation={geo.status === "granted"}
        requestingLocation={geo.status === "requesting"}
        locationMessage={geo.message}
        onRequestLocation={geo.request}
        shownCount={comparisons.length}
        hiddenCount={hiddenCount}
      />

      {cheapest ? (
        <SavingsTicket cheapest={cheapest} mostExpensive={mostExpensive} savings={savings} />
      ) : allComparisons.length > 0 && radiusKm !== null ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-linea bg-tinte-acento px-4 py-3 text-sm">
          <span>
            No encontramos comercios con precios para esta lista dentro de los {radiusKm} km ({hiddenCount} afuera de este radio).
          </span>
          <button
            type="button"
            onClick={() => setRadiusKm(null)}
            className="btn btn-primario btn-sm"
          >
            Ver sin límite de distancia
          </button>
        </div>
      ) : (
        <p className="rounded-2xl border border-linea bg-tinte-acento px-4 py-3 text-sm">
          No encontramos precios publicados para los productos de esta lista.
        </p>
      )}

      {warnings.length > 0 && (
        <ul aria-label="Avisos de la comparación" className="appear flex flex-col gap-2 rounded-2xl border border-linea bg-tinte-acento px-4 py-3 text-sm">
          {warnings.map((warning, i) => (
            <li key={i} className="flex items-start gap-2">
              <AlertIcon size={16} className="mt-0.5 shrink-0 text-alerta" />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-tinta-suave">Ordenados por cobertura y total más económico.</p>
      <Suspense fallback={null}>
        <ComparisonResults mode={mode} onModeChange={setMode} comparisons={comparisons} items={list.items} prices={prices} products={products}
          expanded={expanded} onToggle={(id) => setExpanded(expanded === id ? null : id)} onRequestReport={(target) => setReport(target)} />
      </Suspense>

      <p className="text-xs text-tinta-suave">Fuentes: SEPA, API y carga manual. Los productos discontinuados se excluyen automáticamente.</p>

      <ReportPriceModal target={report} onClose={() => setReport(null)}
        onSent={() => { setReport(null); showToast("¡Gracias! Tu reporte quedó pendiente de revisión"); }} />
    </>
  );
}
