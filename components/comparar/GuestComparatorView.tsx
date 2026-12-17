"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { compareAdHocAction } from "@/app/comparar/actions";
import { Changuito } from "@/components/auth/Changuito";
import { ActionBar } from "@/components/comparar/ActionBar";
import { SavingsTicket } from "@/components/comparar/SavingsTicket";
import { SaveDraftModal } from "@/components/comparar/SaveDraftModal";
import { useDraft, writeDraft } from "@/components/comparar/useDraft";
import { ReportPriceModal, type ReportTarget } from "@/components/comparar/ReportPriceModal";
import { BasketItems } from "@/components/listas/BasketItems";
import { PickerSlot } from "@/components/listas/PickerSlot";
import { BasketSummary } from "@/components/listas/BasketSummary";
import { ProductPicker } from "@/components/listas/ProductPicker";
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  PlusIcon,
} from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { useStatusIsland } from "@/components/ui/StatusIsland";
import { useToast } from "@/components/ui/Toast";
import { useGeolocation } from "@/hooks/useGeolocation";
import { bestPrices, type Category, type Product } from "@/lib/catalogo";
import { CORRIENTES_CENTER, type Retail } from "@/lib/comercios";
import {
  DEFAULT_RADIUS_KM,
  filterComparisonsByRadius,
  fromBackendComparison,
  type BackendComparisonResult,
} from "@/lib/comparacion";
import { formatPrice, plural } from "@/lib/format";
import type { ShoppingListItem } from "@/lib/listas";

// Los resultados aparecen recién al comparar: se descargan en ese momento.
const loadResults = () => import("@/components/comparar/ComparisonResults");
const loadRadius = () => import("@/components/comparar/RadiusFilterBar");
const ComparisonResults = dynamic(() => loadResults().then((m) => m.ComparisonResults), { ssr: false });
const RadiusFilterBar = dynamic(() => loadRadius().then((m) => m.RadiusFilterBar), { ssr: false });

type Step = "lista" | "comparar";
type CompareMode = "comercio" | "producto";

export function GuestComparatorView({
  initialProducts,
  totalProducts,
  categories,
  retails,
  allowCustomCategories,
}: {
  initialProducts: Product[];
  totalProducts: number;
  categories: Category[];
  retails: Retail[];
  allowCustomCategories: boolean;
}) {
  const geo = useGeolocation();
  const entries = useDraft();
  const [step, setStep] = useState<Step>("lista");
  const [mode, setMode] = useState<CompareMode>("comercio");
  const [radiusKm, setRadiusKm] = useState<number | null>(DEFAULT_RADIUS_KM);
  const [comparison, setComparison] = useState<BackendComparisonResult | null>(null);
  const [comparing, setComparing] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [report, setReport] = useState<ReportTarget | null>(null);
  const [authPrompt, setAuthPrompt] = useState<string | null>(null);
  const showToast = useToast();
  const setIsland = useStatusIsland();
  const reqIdRef = useRef(0);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [adding, setAdding] = useState(false);

  // Recalcular comparación en el backend (POST /api/comparisons, público) cuando cambian los ítems
  useEffect(() => {
    if (entries.length === 0) return setIsland("compare", null);

    const reqId = ++reqIdRef.current;
    const payload = entries.map((e) => ({ productId: e.product.id, amount: e.amount }));
    const timer = setTimeout(async () => {
      setComparing(true);
      // Solo se anuncia si tarda: cambiar una cantidad no tiene que abrir la isla cada vez.
      setIsland("compare", { title: `Comparando precios en ${retails.length} comercios…`, busy: true }, { delayMs: 900 });
      const res = await compareAdHocAction(payload);
      if (reqId !== reqIdRef.current) return;
      setComparing(false);
      setIsland("compare", null);
      if (res.ok) {
        setComparison(res.data);
      } else {
        showToast(res.error, "error");
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [entries, showToast, setIsland, retails.length]);

  // Al salir de la vista no quedan avisos de comparación colgados.
  useEffect(() => () => setIsland("compare", null), [setIsland]);

  const activeComparison = entries.length === 0 ? null : comparison;
  const activeComparing = entries.length > 0 && comparing;

  const origin = geo.coords ?? CORRIENTES_CENTER;
  const items: ShoppingListItem[] = useMemo(
    () => entries.map((e) => ({ id: e.product.id, productId: e.product.id, amount: e.amount })),
    [entries],
  );
  const products = useMemo(() => entries.map((e) => e.product), [entries]);
  const derived = useMemo(
    () => fromBackendComparison(activeComparison, retails, products),
    [activeComparison, retails, products],
  );
  const { comparisons: nearbyComparisons, hiddenCount } = useMemo(
    () => filterComparisonsByRadius(derived.comparisons, origin, radiusKm),
    [derived.comparisons, origin, radiusKm],
  );
  const nearbyRetailIds = useMemo(() => new Set(nearbyComparisons.map((c) => c.retail.id)), [nearbyComparisons]);
  const nearbyPrices = useMemo(
    () => derived.prices.filter((p) => nearbyRetailIds.has(p.retailId)),
    [derived.prices, nearbyRetailIds],
  );
  const best = useMemo(() => bestPrices(nearbyPrices), [nearbyPrices]);

  const cheapest = nearbyComparisons.find((c) => c.cheapest) ?? null;
  const mostExpensive = nearbyComparisons
    .filter((c) => c.comparable)
    .reduce<typeof cheapest>((acc, c) => (!acc || c.total > acc.total ? c : acc), null);
  const savings = cheapest && mostExpensive ? Math.max(0, mostExpensive.total - cheapest.total) : 0;
  const comparableCount = nearbyComparisons.filter((c) => c.comparable).length;
  const totalUnits = entries.reduce((sum, e) => sum + e.amount, 0);

  // Se anuncia cuando cambia cuál es el comercio más barato (por la lista o por el radio).
  const winnerId = entries.length > 0 && !activeComparing && cheapest && cheapest.total > 0 ? cheapest.retail.id : null;
  const announced = useRef<string | null>(null);
  useEffect(() => {
    if (!winnerId || !cheapest || announced.current === winnerId) return;
    announced.current = winnerId;
    setIsland("compare", {
      title: `Más barato: ${cheapest.retail.name}`,
      detail: savings > 0 ? `Ahorrás ${formatPrice(savings)}` : undefined,
    }, { ttlMs: 4000 });
  }, [winnerId, cheapest, savings, setIsland]);

  function addProduct(product: Product) {
    const exists = entries.some((e) => e.product.id === product.id);
    writeDraft((prev) =>
      exists
        ? prev.map((e) => (e.product.id === product.id ? { ...e, amount: e.amount + 1 } : e))
        : [...prev, { product, amount: 1 }],
    );
    showToast(`${product.name} ${exists ? "+1" : "agregado a la lista"}`);
  }

  function changeAmount(productId: string, amount: number) {
    writeDraft((prev) => prev.map((e) => (e.product.id === productId ? { ...e, amount } : e)));
  }

  function removeProduct(productId: string) {
    const index = entries.findIndex((e) => e.product.id === productId);
    const found = entries[index];
    writeDraft((prev) => prev.filter((e) => e.product.id !== productId));
    if (!found) return;
    // Vuelve a su lugar, salvo que ya se haya agregado de nuevo.
    const restore = () => writeDraft((prev) =>
      prev.some((e) => e.product.id === productId) ? prev : [...prev.slice(0, index), found, ...prev.slice(index)]);
    showToast(`${found.product.name} salió de la lista`, "success", { label: "Deshacer", onClick: restore });
  }

  function openCompare() {
    if (entries.length === 0) return setIsland("compare", null);
    void loadResults();
    void loadRadius();
    setExpanded(cheapest?.retail.id ?? nearbyComparisons[0]?.retail.id ?? null);
    setStep("comparar");
  }

  return (
    <>
      <div className="appear flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-alerta">Sin necesidad de iniciar sesión</p>
            <h1 className="font-titulo text-[32px] font-extrabold leading-tight">
              {step === "lista" ? "Armá tu lista y compará" : "Comparación de precios"}
            </h1>
            <p className="mt-1 text-sm text-tinta-suave">
              {entries.length === 0
                ? "Elegí productos del catálogo real de Corrientes para ver en qué supermercado te conviene comprar."
                : `${plural(entries.length, "producto", "productos")} · ${plural(totalUnits, "artículo", "artículos")} · ${plural(retails.length, "comercio", "comercios")}`}
            </p>
          </div>

          <div ref={actionsRef} className="flex flex-wrap items-center gap-2.5">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => setSaveOpen(true)}
                className="flex h-12 items-center gap-2 rounded-control border border-linea-fuerte bg-papel px-4 text-sm font-semibold text-marca hover:bg-hundido"
              >
                Guardar lista
              </button>
            )}

            {step === "lista" ? (
              entries.length > 0 ? (
                <button
                  type="button"
                  onClick={openCompare}
                  className="btn btn-primario btn-lg gap-2"
                >
                  Comparar precios <ArrowRightIcon size={18} />
                </button>
              ) : (
                <span
                  className="btn btn-primario btn-lg cursor-not-allowed opacity-50 gap-2"
                  title="Agregá productos para comparar"
                >
                  Comparar precios <ArrowRightIcon size={18} />
                </span>
              )
            ) : (
              <button
                type="button"
                onClick={() => setStep("lista")}
                className="btn btn-primario btn-lg gap-2"
              >
                <ArrowLeftIcon size={17} /> Editar lista
              </button>
            )}
          </div>
        </div>
      </div>

      {step === "lista" && entries.length > 0 && (
        <ActionBar anchor={actionsRef} productCount={entries.length} onCompare={openCompare}
          total={activeComparing ? "Calculando…" : cheapest ? formatPrice(cheapest.total) : "Sin precios"} />
      )}

      {step === "lista" ? (
        <div className="grid pb-24 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <BasketSummary
              label="Resumen de tu changuito"
              kicker="Lista rápida"
              units={totalUnits}
              productCount={entries.length}
              total={activeComparing ? "Calculando…" : cheapest ? formatPrice(cheapest.total) : "Sin precios"}
              totalHint={
                cheapest
                  ? `en ${cheapest.retail.name}`
                  : entries.length === 0
                    ? "Agregá productos para estimar"
                    : "No encontramos precios para estos productos"
              }
              savings={savings}
              retailsCount={comparableCount}
            />

            <BasketItems
              title="Productos en tu lista"
              titleId="productos-lista-rapida"
              emptyHint="Buscá productos en el panel de la derecha para armar tu lista y comparar precios al instante."
              entries={entries}
              best={best}
              onAmountChange={changeAmount}
              onRemove={removeProduct}
              onClear={() => setClearOpen(true)}
              onAdd={() => setAdding(true)}
            />
          </div>

          <PickerSlot open={adding} onOpenChange={setAdding}>
            <ProductPicker
              initialProducts={initialProducts}
              totalProducts={totalProducts}
              categories={categories}
              allowCustomCategories={allowCustomCategories}
              best={best}
              items={items}
              onAdd={addProduct}
              onToast={showToast}
            />
            <p className="rounded-2xl border border-linea bg-tinte-acento p-4 text-xs leading-relaxed text-tinta-suave">
              <strong className="block text-sm text-marca">¿Querés guardar esta lista?</strong>
              {allowCustomCategories
                ? "Podés armar y comparar sin cuenta. Registrate para guardar listas, crear categorías personales, dejar reseñas o reportar precios."
                : "Podés armar y comparar sin cuenta. Registrate para guardar listas, dejar reseñas o reportar precios."}
            </p>
          </PickerSlot>
        </div>
      ) : entries.length === 0 ? (
        <div className="appear flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-linea-vacio bg-papel px-6 py-10 text-center">
          <Changuito state="idle" className="h-auto w-32" />
          <p className="text-[17px] font-bold">Todavía no hay productos para comparar</p>
          <button
            type="button"
            onClick={() => setStep("lista")}
            className="btn btn-primario mt-2 gap-1.5"
          >
            <PlusIcon size={16} /> Agregar productos
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-tinta-suave" aria-live="polite">
              {activeComparing ? "Actualizando precios…" : "Ordenados por cobertura y total más económico."}
            </p>
          </div>

          <RadiusFilterBar
            radiusKm={radiusKm}
            onRadiusChange={setRadiusKm}
            usingUserLocation={geo.status === "granted"}
            requestingLocation={geo.status === "requesting"}
            locationMessage={geo.message}
            onRequestLocation={geo.request}
            shownCount={nearbyComparisons.length}
            hiddenCount={hiddenCount}
          />

          {cheapest ? (
            <SavingsTicket cheapest={cheapest} mostExpensive={mostExpensive} savings={savings} />
          ) : derived.comparisons.length > 0 && radiusKm !== null ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-linea bg-tinte-acento px-4 py-3 text-sm">
              <span>
                No encontramos comercios con precios para esta lista dentro de los {radiusKm} km ({hiddenCount} afuera de este radio).
              </span>
              <button
                type="button"
                onClick={() => setRadiusKm(null)}
                className="btn btn-primario btn-sm"
              >
                Ver toda la provincia
              </button>
            </div>
          ) : (
            <p className="rounded-2xl border border-linea bg-tinte-acento px-4 py-3 text-sm">
              No encontramos precios publicados para los productos de esta lista.
            </p>
          )}

          {derived.warnings.length > 0 && (
            <ul
              aria-label="Avisos de la comparación"
              className="appear flex flex-col gap-2 rounded-2xl border border-linea bg-tinte-acento px-4 py-3 text-sm"
            >
              {derived.warnings.map((warning, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertIcon size={16} className="mt-0.5 shrink-0 text-alerta" />
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          )}

          <Suspense fallback={null}>
            <ComparisonResults
              mode={mode}
              onModeChange={setMode}
              comparisons={nearbyComparisons}
              items={items}
              prices={nearbyPrices}
              products={products}
              expanded={expanded}
              onToggle={(id) => setExpanded(expanded === id ? null : id)}
              onRequestReport={(target, isLoggedIn) => {
                if (!isLoggedIn) {
                  setAuthPrompt("Iniciá sesión para reportar un precio incorrecto.");
                } else {
                  setReport(target);
                }
              }}
            />
          </Suspense>

          <p className="text-xs text-tinta-suave">
            Fuentes: SEPA, API y carga manual. Los productos discontinuados se excluyen automáticamente.
          </p>
        </div>
      )}

      <Suspense fallback={null}>
        <SaveDraftModal
          open={saveOpen}
          defaultPrice={cheapest?.total ?? 0}
          items={items}
          onClose={() => setSaveOpen(false)}
          onSaved={() => {
            writeDraft(() => []);
          }}
        />
      </Suspense>

      <Modal open={clearOpen} onClose={() => setClearOpen(false)} labelledBy="vaciar-rapida-titulo" role="alertdialog">
        <Changuito state="private" className="mx-auto h-auto w-24" />
        <h2 id="vaciar-rapida-titulo" className="font-titulo text-xl font-extrabold">¿Vaciar tu lista?</h2>
        <p className="leading-relaxed text-tinta-suave">Se quitan todos los productos seleccionados.</p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setClearOpen(false)}
            className="h-11.5 rounded-control border border-linea-fuerte bg-papel px-4.5 text-sm font-semibold hover:bg-hundido"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              writeDraft(() => []);
              setComparison(null);
              setClearOpen(false);
              setStep("lista");
              showToast("Lista vaciada");
            }}
            className="btn btn-peligro"
          >
            Vaciar lista
          </button>
        </div>
      </Modal>

      <Modal open={authPrompt !== null} onClose={() => setAuthPrompt(null)} labelledBy="requiere-cuenta-titulo">
        <Changuito state="idle" className="mx-auto h-auto w-24" />
        <h2 id="requiere-cuenta-titulo" className="font-titulo text-xl font-extrabold">Necesitás iniciar sesión</h2>
        <p className="leading-relaxed text-tinta-suave">{authPrompt}</p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setAuthPrompt(null)}
            className="h-11 rounded-control border border-linea-fuerte bg-papel px-4 text-sm font-semibold hover:bg-hundido"
          >
            Ahora no
          </button>
          <Link
            href="/login"
            className="btn btn-primario"
          >
            Iniciar sesión
          </Link>
        </div>
      </Modal>

      <ReportPriceModal
        target={report}
        onClose={() => setReport(null)}
        onSent={() => {
          setReport(null);
          showToast("¡Gracias! Tu reporte quedó pendiente de revisión");
        }}
      />
    </>
  );
}
