"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { writeDraft } from "@/components/comparar/useDraft";
import { ProductDetail } from "@/components/listas/ProductDetail";
import { SearchIcon, StoreIcon } from "@/components/ui/Icons";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { useToast } from "@/components/ui/Toast";
import type { Product } from "@/lib/catalogo";
import { formatPrice } from "@/lib/format";

type Store = { id: string; name: string; chain: string; zone: string };
type Item = { value: string; label: string } & ({ kind: "producto"; product: Product } | { kind: "comercio"; store: Store });
type Group = { value: string; items: Item[] };

const MIN_CHARS = 2;
const MAX_STORES = 5;
const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Buscar un producto o un comercio desde cualquier pantalla. */
export default function CommandSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const showToast = useToast();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; products: Product[] | null }>({ query: "", products: [] });
  const [stores, setStores] = useState<Store[]>([]);
  const [detail, setDetail] = useState<Product | null>(null);
  const q = query.trim();
  const searching = q.length >= MIN_CHARS && found.query !== q;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalogo/comercios", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data: { items: Store[] }) => setStores(data.items))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (q.length < MIN_CHARS) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q, limit: "8" });
        const res = await fetch(`/api/catalogo/productos?${params}`, { signal: controller.signal });
        const products = res.ok ? ((await res.json()) as { items: Product[] }).items : null;
        setFound({ query: q, products });
      } catch {
        if (!controller.signal.aborted) setFound({ query: q, products: null });
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  const active = q.length >= MIN_CHARS;
  const productItems: Item[] = active && !searching
    ? (found.products ?? []).map((p) => ({ kind: "producto", value: p.id, label: p.name, product: p }))
    : [];
  const storeItems: Item[] = active
    ? stores
        .filter((s) => normalize(`${s.name} ${s.chain} ${s.zone}`).includes(normalize(q)))
        .slice(0, MAX_STORES)
        .map((s) => ({ kind: "comercio", value: s.id, label: s.name, store: s }))
    : [];
  const groups: Group[] = [
    { value: "Productos", items: productItems },
    { value: "Comercios", items: storeItems },
  ].filter((g) => g.items.length > 0);

  const status = !active
    ? "Escribí al menos 2 letras. Por ejemplo: yerba, leche o un barrio."
    : searching
      ? "Buscando…"
      : found.products === null
        ? "No pudimos buscar productos. Probá de nuevo."
        : groups.length === 0
          ? "No encontramos productos ni comercios."
          : "";

  function close() {
    onOpenChange(false);
    setQuery("");
  }

  function choose(item: Item) {
    close();
    if (item.kind === "producto") setDetail(item.product);
    else router.push(`/comercios/${item.store.id}`);
  }

  function addToQuickList(product: Product) {
    writeDraft((prev) =>
      prev.some((e) => e.product.id === product.id)
        ? prev.map((e) => (e.product.id === product.id ? { ...e, amount: e.amount + 1 } : e))
        : [...prev, { product, amount: 1 }],
    );
    showToast(`${product.name} agregado a la lista rápida`, "success", { label: "Ver", onClick: () => router.push("/comparar") });
  }

  return (
    <>
      <Dialog.Root open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup aria-label="Buscar productos y comercios"
            className="vidrio-denso fixed top-[8dvh] left-1/2 z-50 flex max-h-[80dvh] w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-hoja text-tinta outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Autocomplete.Root open inline items={groups} filter={null} value={query} autoHighlight="always" keepHighlight
              itemToStringValue={(item: Item) => item.label}
              onValueChange={(value, details) => {
                // Elegir un resultado no tiene que escribir su nombre en el campo.
                if (details.reason !== "item-press") setQuery(value);
              }}>
              <div className="flex items-center gap-2.5 border-b border-linea-fuerte px-4">
                <SearchIcon size={18} className="shrink-0 text-tinta-suave" />
                <Autocomplete.Input aria-label="Buscar producto o comercio" placeholder="Buscar producto o comercio…"
                  className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none" />
                <Dialog.Close className="btn btn-secundario btn-sm shrink-0">Cerrar</Dialog.Close>
              </div>

              <div className="min-h-0 overflow-y-auto overscroll-contain p-2">
                <p role="status" className={status ? "px-3 py-6 text-center text-sm text-tinta-suave" : "sr-only"}>{status}</p>
                <Autocomplete.List>
                  {(group: Group) => (
                    <Autocomplete.Group key={group.value} items={group.items} className="mb-2 last:mb-0">
                      <Autocomplete.GroupLabel className="px-3 py-1.5 text-kicker font-semibold uppercase tracking-wide text-tinta-suave">
                        {group.value}
                      </Autocomplete.GroupLabel>
                      <Autocomplete.Collection>
                        {(item: Item) => (
                          <Autocomplete.Item key={item.value} value={item} onClick={() => choose(item)}
                            className="flex cursor-pointer items-center gap-3 rounded-control px-3 py-2 outline-none data-highlighted:bg-tinte-marca">
                            {item.kind === "producto"
                              ? <ProductThumb product={item.product} size="sm" />
                              : <span className="grid size-9 shrink-0 place-items-center rounded-control bg-hundido text-marca"><StoreIcon size={17} /></span>}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-meta font-semibold">{item.label}</span>
                              <span className="block truncate text-kicker text-tinta-suave">
                                {item.kind === "producto"
                                  ? `${item.product.brand} · ${item.product.unitOfMeasurement}`
                                  : [item.store.chain, item.store.zone].filter(Boolean).join(" · ")}
                              </span>
                            </span>
                            {item.kind === "producto" && !!item.product.bestPrice && (
                              <span className="shrink-0 text-meta font-bold tabular-nums text-marca">desde {formatPrice(item.product.bestPrice)}</span>
                            )}
                          </Autocomplete.Item>
                        )}
                      </Autocomplete.Collection>
                    </Autocomplete.Group>
                  )}
                </Autocomplete.List>
              </div>
            </Autocomplete.Root>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <ProductDetail product={detail} onClose={() => setDetail(null)} onAdd={addToQuickList} />
    </>
  );
}
