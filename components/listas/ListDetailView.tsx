"use client";

import Link from "next/link";
import { ViewTransition, useEffect, useMemo, useRef, useState } from "react";
import { BasketItems } from "@/components/listas/BasketItems";
import { ActionBar } from "@/components/comparar/ActionBar";
import { PickerSlot } from "@/components/listas/PickerSlot";
import { BasketSummary } from "@/components/listas/BasketSummary";
import { RenameModal, ReferencePriceModal } from "@/components/listas/ListModals";
import { ReferenceBudget } from "@/components/listas/ReferenceBudget";
import { useComparison } from "@/components/listas/useComparison";
import {
  addListItemAction,
  clearListItemsAction,
  deleteListItemAction,
  getListComparisonAction,
  updateListAction,
  updateListItemAction,
} from "@/app/listas/actions";
import { Changuito } from "@/components/auth/Changuito";
import { ProductPicker } from "@/components/listas/ProductPicker";
import { ArrowLeftIcon, ArrowRightIcon, PencilIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatPrice, formatRelativeDate, plural } from "@/lib/format";
import type { BackendComparisonResult } from "@/lib/comparacion";
import type { Product } from "@/lib/catalogo";
import type { Category } from "@/lib/catalogo";
import type { Retail } from "@/lib/comercios";
import type { CustomCategory } from "@/lib/catalogo";
import type { ShoppingListDetail } from "@/lib/listas";

const AMOUNT_DEBOUNCE_MS = 450;

type AmountEntry = {
  itemId: string;
  /** Último valor confirmado por el servidor. Sirve para revertir si falla el siguiente guardado. */
  confirmed: number;
  latest: number;
  timer: ReturnType<typeof setTimeout> | null;
  requestId: number;
};

export function ListDetailView({
  initialList,
  initialComparison,
  listProducts,
  initialProducts,
  totalProducts,
  categories,
  retails,
  initialCustomCategories = [],
}: {
  initialList: ShoppingListDetail;
  initialComparison: BackendComparisonResult | null;
  listProducts: Product[];
  initialProducts: Product[];
  totalProducts: number;
  categories: Category[];
  retails: Retail[];
  initialCustomCategories?: CustomCategory[];
}) {
  const [list, setList] = useState(initialList);
  const [comparison, setComparison] = useState<BackendComparisonResult | null>(initialComparison);
  const [knownProducts, setKnownProducts] = useState<Product[]>(() => {
    const seen = new Set<string>();
    const merged: Product[] = [];
    for (const p of [...listProducts, ...initialProducts]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        merged.push(p);
      }
    }
    return merged;
  });
  const showToast = useToast();
  const [editing, setEditing] = useState<"name" | "price" | "clear" | null>(null);
  const [clearing, setClearing] = useState(false);
  const [adding, setAdding] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Cada refresco de comparación lleva un id: las respuestas viejas se descartan.
  const comparisonRequestId = useRef(0);
  // Cantidades pendientes: una entrada por producto, con su timer y el último valor confirmado.
  const amountEntries = useRef(new Map<string, AmountEntry>());
  const amountRequestSeq = useRef(0);

  useEffect(() => {
    const entries = amountEntries.current;
    return () => {
      for (const entry of entries.values()) {
        if (entry.timer) clearTimeout(entry.timer);
      }
      entries.clear();
      comparisonRequestId.current += 1;
    };
  }, []);

  const productById = useMemo(() => new Map(knownProducts.map((p) => [p.id, p])), [knownProducts]);
  const { best, estimate } = useComparison(comparison, retails, knownProducts);

  async function refreshComparison(hasItems: boolean) {
    const requestId = ++comparisonRequestId.current;
    if (!hasItems) {
      setComparison(null);
      return;
    }
    const res = await getListComparisonAction(list.id);
    // Si mientras tanto hubo otro refresco (o se vació la lista), esta respuesta ya no sirve.
    if (requestId !== comparisonRequestId.current) return;
    if (res.ok) setComparison(res.data ?? null);
  }

  const totalUnits = list.items.reduce((sum, item) => sum + item.amount, 0);

  function touch(changes: Partial<ShoppingListDetail>) {
    setList((prev) => {
      const next = { ...prev, ...changes, lastModifiedAt: new Date().toISOString() };
      return { ...next, itemsCount: next.items.length };
    });
  }

  function cancelPendingAmount(productId: string) {
    const entry = amountEntries.current.get(productId);
    if (entry?.timer) clearTimeout(entry.timer);
    amountEntries.current.delete(productId);
  }

  function cancelAllPendingAmounts() {
    for (const entry of amountEntries.current.values()) {
      if (entry.timer) clearTimeout(entry.timer);
    }
    amountEntries.current.clear();
  }

  async function addProduct(product: Product) {
    const productId = product.id;
    const existing = list.items.find((i) => i.productId === productId);
    // Si había un cambio de cantidad esperando, lo descartamos: la respuesta del alta manda.
    cancelPendingAmount(productId);

    const result = await addListItemAction(list.id, productId, 1);
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }

    setKnownProducts((prev) => (prev.some((p) => p.id === product.id) ? prev : [...prev, product]));
    const saved = result.data;
    if (!saved) return;
    setList((prev) => {
      const hasItem = prev.items.some((i) => i.id === saved.id || i.productId === productId);
      const items = hasItem
        ? prev.items.map((i) => (i.id === saved.id || i.productId === productId ? saved : i))
        : [...prev.items, saved];
      return { ...prev, items, itemsCount: items.length, lastModifiedAt: new Date().toISOString() };
    });
    showToast(`${product.name} ${existing ? "+1" : "agregado a la lista"}`);
    void refreshComparison(true);
  }

  function changeAmount(productId: string, amount: number) {
    const item = list.items.find((i) => i.productId === productId);
    if (!item) return;

    // Optimista inmediato; el último valor confirmado queda en la entrada para revertir.
    setList((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === item.id ? { ...i, amount } : i)),
      lastModifiedAt: new Date().toISOString(),
    }));

    let entry = amountEntries.current.get(productId);
    if (!entry) {
      entry = { itemId: item.id, confirmed: item.amount, latest: amount, timer: null, requestId: 0 };
      amountEntries.current.set(productId, entry);
    } else {
      entry.latest = amount;
    }

    if (entry.timer) clearTimeout(entry.timer);
    const currentEntry = entry;

    currentEntry.timer = setTimeout(() => {
      currentEntry.timer = null;
      const requestId = ++amountRequestSeq.current;
      currentEntry.requestId = requestId;

      void updateListItemAction(list.id, currentEntry.itemId, currentEntry.latest).then((result) => {
        // Si el producto se quitó o se vació la lista, esta respuesta ya no aplica.
        if (amountEntries.current.get(productId) !== currentEntry) return;

        if (!result.ok) {
          // Si hay un cambio más nuevo esperando, no lo pisamos con este error.
          if (currentEntry.requestId !== requestId || currentEntry.timer) return;
          amountEntries.current.delete(productId);
          setList((prev) => ({
            ...prev,
            items: prev.items.map((i) =>
              i.id === currentEntry.itemId ? { ...i, amount: currentEntry.confirmed } : i),
          }));
          showToast(result.error, "error");
          return;
        }

        const saved = result.data;
        if (!saved) return;
        currentEntry.confirmed = saved.amount;

        // Solo aplicamos la respuesta si es la última y no hay otro cambio pendiente.
        if (currentEntry.requestId !== requestId || currentEntry.timer) return;

        amountEntries.current.delete(productId);
        setList((prev) => ({
          ...prev,
          items: prev.items.map((i) => (i.id === saved.id ? saved : i)),
          lastModifiedAt: new Date().toISOString(),
        }));
        void refreshComparison(true);
      });
    }, AMOUNT_DEBOUNCE_MS);
  }

  async function removeProduct(productId: string) {
    const item = list.items.find((i) => i.productId === productId);
    if (!item) return;

    cancelPendingAmount(productId);
    const previousItems = list.items;
    touch({ items: list.items.filter((i) => i.id !== item.id) });

    const result = await deleteListItemAction(list.id, item.id);
    if (!result.ok) {
      setList((prev) => ({ ...prev, items: previousItems, itemsCount: previousItems.length }));
      showToast(result.error, "error");
      return;
    }

    showToast(`${productById.get(productId)?.name ?? "Producto"} salió de la lista`, "success", {
      label: "Deshacer",
      onClick: () => void restoreProduct(productId, item.amount),
    });
    void refreshComparison(previousItems.length > 1);
  }

  async function restoreProduct(productId: string, amount: number) {
    const result = await addListItemAction(list.id, productId, amount);
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    const saved = result.data;
    if (!saved) return;
    setList((prev) => {
      const items = [...prev.items.filter((i) => i.productId !== productId), saved];
      return { ...prev, items, itemsCount: items.length, lastModifiedAt: new Date().toISOString() };
    });
    void refreshComparison(true);
  }

  async function clearList() {
    if (clearing) return;
    setClearing(true);
    cancelAllPendingAmounts();
    const result = await clearListItemsAction(list.id, list.items.map((i) => i.id));
    setClearing(false);

    if (!result.ok) {
      setEditing(null);
      showToast(result.error, "error");
      return;
    }

    touch({ items: [] });
    void refreshComparison(false);
    setEditing(null);
    showToast("Lista vaciada");
  }

  const basket = list.items.flatMap((item) => {
    const product = productById.get(item.productId);
    return product ? [{ product, amount: item.amount }] : [];
  });

  return (
    <>
      <div className="appear flex flex-col gap-3">
        <Link href="/listas" transitionTypes={["nav-back"]} className="flex w-fit items-center gap-1.5 text-sm font-medium text-tinta-suave hover:text-marca">
          <ArrowLeftIcon size={16} /> Mis listas
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ViewTransition name={`lista-${list.id}`} share="morph" default="none">
                <h1 className="truncate font-titulo text-[32px] font-extrabold leading-tight">{list.nameList}</h1>
              </ViewTransition>
              <button type="button" onClick={() => setEditing("name")} aria-label="Cambiar el nombre de la lista"
                className="btn btn-secundario size-11 shrink-0 p-0 text-marca">
                <PencilIcon size={18} />
              </button>
            </div>
            <p className="mt-1 text-sm text-tinta-suave">
              Modificada <span suppressHydrationWarning>{formatRelativeDate(list.lastModifiedAt)}</span>
              {" · "}{plural(list.items.length, "producto", "productos")} · {plural(totalUnits, "artículo", "artículos")}
            </p>
          </div>
          <div ref={actionsRef}>
          {list.items.length > 0 ? (
            <Link href={`/listas/${list.id}/comparar`} transitionTypes={["nav-forward"]}
              className="btn btn-primario btn-lg">
              Comparar precios <ArrowRightIcon size={18} />
            </Link>
          ) : (
            <span className="btn btn-primario btn-lg cursor-not-allowed opacity-50" aria-disabled="true"
              title="Agregá productos para comparar">
              Comparar precios <ArrowRightIcon size={18} />
            </span>
          )}
          </div>
        </div>
      </div>

      {list.items.length > 0 && (
        <ActionBar anchor={actionsRef} productCount={list.items.length} href={`/listas/${list.id}/comparar`}
          total={estimate.cheapest ? formatPrice(estimate.cheapest.total) : "Sin precios"} />
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <BasketSummary
            label="Resumen de la lista"
            kicker="Resumen del changuito"
            units={totalUnits}
            productCount={list.items.length}
            total={estimate.cheapest ? formatPrice(estimate.cheapest.total) : "Sin precios"}
            totalHint={estimate.cheapest ? `en ${estimate.cheapest.retail.name}` : "Agregá productos para estimar"}
            savings={estimate.savings}
            retailsCount={estimate.retailsCount}
          >
            <ReferenceBudget reference={list.referencePrice} spent={estimate.cheapest?.total ?? 0} onEdit={() => setEditing("price")} />
          </BasketSummary>

          <BasketItems
            title="Productos en la lista"
            titleId="productos-titulo"
            emptyHint="Buscá productos en el panel y después compará precios."
            entries={basket}
            best={best}
            onAmountChange={changeAmount}
            onRemove={removeProduct}
            onClear={() => setEditing("clear")}
            onAdd={() => setAdding(true)}
          />
        </div>

        <PickerSlot open={adding} onOpenChange={setAdding}>
          <ProductPicker
            initialProducts={initialProducts}
            totalProducts={totalProducts}
            categories={categories}
            initialCustomCategories={initialCustomCategories}
            best={best}
            items={list.items}
            onAdd={addProduct}
            onToast={showToast}
          />
          <p className="rounded-2xl border border-linea bg-tinte-acento p-4 text-xs leading-relaxed text-tinta-suave">
            <strong className="block text-sm text-marca">Tip de Changuito</strong>
            El &quot;mejor precio&quot; es el más bajo publicado entre todos los comercios. En la comparación ves el total en cada uno.
          </p>
        </PickerSlot>
      </div>

      <RenameModal open={editing === "name"} current={list.nameList} onClose={() => setEditing(null)}
        onSave={async (nameList) => {
          const result = await updateListAction(list.id, nameList, list.referencePrice);
          if (!result.ok) return result.error;
          if (!result.data) return null;
          touch({ nameList: result.data.nameList, lastModifiedAt: result.data.lastModifiedAt });
          setEditing(null);
          showToast("Nombre actualizado");
          return null;
        }} />

      <ReferencePriceModal open={editing === "price"} current={list.referencePrice} onClose={() => setEditing(null)}
        onSave={async (referencePrice) => {
          const result = await updateListAction(list.id, list.nameList, referencePrice);
          if (!result.ok) return result.error;
          if (!result.data) return null;
          touch({ referencePrice: result.data.referencePrice, lastModifiedAt: result.data.lastModifiedAt });
          setEditing(null);
          showToast("Precio de referencia actualizado");
          return null;
        }} />

      <Modal open={editing === "clear"} onClose={() => setEditing(null)} labelledBy="vaciar-titulo" role="alertdialog">
        <Changuito state="private" className="mx-auto h-auto w-24" />
        <h2 id="vaciar-titulo" className="font-titulo text-xl font-extrabold">¿Vaciar la lista?</h2>
        <p className="leading-relaxed text-tinta-suave">Se quitan todos los productos. El nombre y el precio de referencia se mantienen.</p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={() => setEditing(null)} disabled={clearing}
            className="btn btn-secundario">Cancelar</button>
          <button type="button" onClick={clearList} disabled={clearing}
            className="btn btn-peligro">
            {clearing ? "Vaciando…" : "Vaciar lista"}
          </button>
        </div>
      </Modal>

    </>
  );
}
