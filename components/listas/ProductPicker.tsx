"use client";

import type { ShowToast } from "@/components/ui/Toast";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import {
  addProductToCustomCategoryAction,
  createCustomCategoryAction,
  deleteCustomCategoryAction,
  removeProductFromCustomCategoryAction,
} from "@/app/listas/actions";
import { Field, ModalButtons } from "@/components/ui/Form";
import { CheckIcon, ChevronDownIcon, CloseIcon, PlusIcon, SearchIcon, SparklesIcon, StarIcon, TrashIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { type Category, type CustomCategory, type Product } from "@/lib/catalogo";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { formatPrice } from "@/lib/format";
import type { ShoppingListItem } from "@/lib/listas";
import { useProductSearch } from "@/components/listas/useProductSearch";
import { PRODUCT_MORPH, ProductDetail } from "@/components/listas/ProductDetail";

export function ProductPicker({
  initialProducts,
  totalProducts,
  categories,
  initialCustomCategories = [],
  allowCustomCategories = true,
  best,
  items,
  onAdd,
  onToast,
}: {
  initialProducts: Product[];
  totalProducts: number;
  categories: Category[];
  initialCustomCategories?: CustomCategory[];
  allowCustomCategories?: boolean;
  best: Record<string, number>;
  items: ShoppingListItem[];
  onAdd: (product: Product) => void;
  onToast: ShowToast;
}) {
  const {
    search,
    setSearch,
    categoryId,
    setCategoryId,
    sort,
    setSort,
    products,
    total,
    isLoading,
    loadingMore,
    loadMore,
    PAGE_SIZE,
  } = useProductSearch({ initialProducts, totalProducts });

  const [custom, setCustom] = useState<CustomCategory[]>(initialCustomCategories);
  const [customId, setCustomId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  // El buscador puede estar dos veces en el documento (columna y hoja): los ids no se repiten.
  const ids = useId();

  /** La miniatura tocada se transforma en la de la ficha, donde el navegador lo permite. */
  function openDetail(product: Product, thumb: HTMLElement | null) {
    if (!thumb || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return setDetail(product);
    }
    thumb.style.viewTransitionName = PRODUCT_MORPH;
    document.startViewTransition(() => {
      thumb.style.viewTransitionName = "";
      flushSync(() => setDetail(product));
    });
  }

  const activeCustom = allowCustomCategories ? (custom.find((c) => c.id === customId) ?? null) : null;
  const amounts = new Map(items.map((i) => [i.productId, i.amount]));

  async function toggleInCustom(productId: string) {
    if (!activeCustom) return;
    const linkId = activeCustom.productLinks[productId];

    if (linkId) {
      const result = await removeProductFromCustomCategoryAction(linkId);
      if (!result.ok) {
        onToast(result.error, "error");
        return;
      }
      setCustom((prev) => prev.map((c) => {
        if (c.id !== activeCustom.id) return c;
        const nextLinks = { ...c.productLinks };
        delete nextLinks[productId];
        return { ...c, productLinks: nextLinks };
      }));
      return;
    }

    const result = await addProductToCustomCategoryAction(activeCustom.id, productId);
    if (!result.ok) {
      onToast(result.error, "error");
      return;
    }
    const newLinkId = result.data?.linkId;
    if (!newLinkId) return;
    setCustom((prev) => prev.map((c) => c.id !== activeCustom.id ? c : {
      ...c,
      productLinks: { ...c.productLinks, [productId]: newLinkId },
    }));
  }

  async function removeCustom(category: CustomCategory) {
    const result = await deleteCustomCategoryAction(category.id);
    if (!result.ok) {
      onToast(result.error, "error");
      return;
    }
    setCustom((prev) => prev.filter((c) => c.id !== category.id));
    setCustomId(null);
    onToast(`Categoría «${category.name}» eliminada`);
  }

  const remaining = Math.max(0, total - products.length);
  const chip = (active: boolean) =>
    `flex min-h-9 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors ${
      active ? "border-marca/30 bg-tinte-marca text-marca" : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"}`;

  return (
    <section aria-labelledby={`${ids}-titulo`} className="appear tarjeta flex flex-col p-0 [animation-delay:180ms]">
      <div className="border-b border-linea-fuerte p-4">
        {/* En la hoja (menos de lg) el título ya lo pone la hoja. */}
        <div className="flex items-center justify-between max-lg:sr-only">
          <h2 id={`${ids}-titulo`} className="font-titulo text-base font-extrabold">Agregar productos</h2>
          <span className="rounded-full bg-hundido px-2 py-0.5 text-xs font-semibold text-tinta-suave">{items.length} en la lista</span>
        </div>
        <div className="relative lg:mt-3">
          <label htmlFor={`${ids}-buscar`} className="sr-only">Buscar productos para agregar</label>
          <SearchIcon size={18} className="absolute left-3.5 top-[15px] text-tinta-suave" />
          <input id={`${ids}-buscar`} type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto o marca (ej.: yerba, leche, arroz)…"
            className="input h-12 rounded-control pl-10.5 pr-3.5" />
        </div>
      </div>

      <div className="border-b border-linea-fuerte px-4 py-3">
        {categories.length > 1 && (
          <>
            <p className="mb-2 text-kicker font-semibold uppercase tracking-wide text-tinta-suave">Categorías</p>
            <div className="mb-3 flex flex-wrap gap-1.5">
              <button type="button" aria-pressed={!categoryId} onClick={() => setCategoryId(null)} className={chip(!categoryId)}>Todas</button>
              {categories.map((c) => (
                <button key={c.id} type="button" aria-pressed={categoryId === c.id} onClick={() => setCategoryId(c.id)} className={chip(categoryId === c.id)}>
                  <CategoryIcon name={c.name} size={13} /> {c.name}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center justify-between">
          <p className="text-kicker font-semibold uppercase tracking-wide text-tinta-suave">Mis categorías</p>
          {allowCustomCategories && (
            <button type="button" onClick={() => setCreating(true)}
              className="flex h-9 items-center gap-1 rounded-control px-2 text-xs font-semibold text-marca hover:bg-hundido">
              <PlusIcon size={14} /> Nueva
            </button>
          )}
        </div>
        {allowCustomCategories ? (
          <>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {custom.length === 0 ? (
                <p className="text-xs text-tinta-suave">Creá una para agrupar tus productos de siempre.</p>
              ) : custom.map((c) => {
                const active = customId === c.id;
                return (
                  <span key={c.id} className={`flex min-h-9 items-center gap-1 rounded-full border pl-3 pr-1 text-xs font-semibold ${
                    active ? "border-naranja bg-naranja/10 text-alerta" : "border-dashed border-linea-fuerte bg-hundido/50 text-tinta-suave"}`}>
                    <button type="button" aria-pressed={active} onClick={() => setCustomId(active ? null : c.id)} className="flex items-center gap-1 py-1.5">
                      <SparklesIcon size={13} /> {c.name} <span className="tabular-nums opacity-70">{Object.keys(c.productLinks).length}</span>
                    </button>
                    {active && (
                      <button type="button" onClick={() => removeCustom(c)} aria-label={`Eliminar categoría ${c.name}`}
                        className="grid size-7 place-items-center rounded-full hover:bg-naranja/15"><TrashIcon size={13} /></button>
                    )}
                  </span>
                );
              })}
            </div>
            {activeCustom && (
              <p className="mt-2 text-xs text-tinta-suave">Tocá la estrella de un producto para guardarlo en «{activeCustom.name}».</p>
            )}
          </>
        ) : (
          <p className="mt-1 text-xs text-tinta-suave">
            <Link href="/login" className="font-semibold text-marca hover:underline">Iniciá sesión</Link> para crear categorías personales.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-linea-fuerte px-4 py-2">
        <p id={`${ids}-orden`} className="whitespace-nowrap text-kicker font-semibold uppercase tracking-wide text-tinta-suave">Precio</p>
        <div role="group" aria-labelledby={`${ids}-orden`} className="flex gap-0.5 rounded-full bg-hundido/70 p-0.5">
          {([["asc", "Más bajo", "Ordenar del precio más bajo al más alto"], ["desc", "Más alto", "Ordenar del precio más alto al más bajo"]] as const).map(([value, label, title]) => (
            <button key={value} type="button" aria-pressed={sort === value} onClick={() => setSort(value)} title={title}
              className={`flex h-7 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-kicker font-semibold transition-colors ${
                sort === value
                  ? "bg-papel text-marca shadow-sm"
                  : "text-tinta-suave hover:text-tinta"}`}>
              <ChevronDownIcon size={12} className={value === "asc" ? "rotate-180" : undefined} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-2 lg:max-h-[26rem] lg:overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col gap-2 p-2" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className="esqueleto h-12 rounded-control" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-semibold">No encontramos productos</p>
            <p className="mt-0.5 text-xs text-tinta-suave">Probá con otra palabra o cambiá de categoría.</p>
          </div>
        ) : (
          <>
            <ul>
              {products.map((p) => {
                const amount = amounts.get(p.id) ?? 0;
                const starred = activeCustom ? Boolean(activeCustom.productLinks[p.id]) : false;
                // Precio del catálogo (viene con cada producto); si falta, el de la comparación de la lista
                const price = p.bestPrice ?? best[p.id];
                return (
                  <li key={p.id} className="flex items-center gap-3 rounded-control p-2 hover:bg-hundido/50">
                    <button type="button" onClick={(e) => openDetail(p, e.currentTarget.querySelector<HTMLElement>("[data-thumb]"))}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-control text-left outline-foco focus-visible:outline-2">
                    <span className="sr-only">Ver precios de </span>
                    <span data-thumb><ProductThumb product={p} size="sm" /></span>
                    <span className="block min-w-0 flex-1">
                      <span className="block truncate text-meta font-semibold">{p.name}</span>
                      <span className="block truncate text-kicker text-tinta-suave">{p.brand} · {p.unitOfMeasurement}</span>
                      <span className="block text-etiqueta tabular-nums">
                        {price !== undefined
                          ? <span className="font-bold text-marca">desde {formatPrice(price)}</span>
                          : <span className="text-tinta-suave">Sin precio cercano</span>}
                      </span>
                    </span>
                    </button>
                    {activeCustom && (
                      <button type="button" onClick={() => toggleInCustom(p.id)} aria-pressed={starred}
                        aria-label={starred ? `Quitar ${p.name} de ${activeCustom.name}` : `Guardar ${p.name} en ${activeCustom.name}`}
                        className="grid size-10 shrink-0 place-items-center rounded-full border border-linea-fuerte bg-papel hover:border-mostaza">
                        <StarIcon size={16} filled={starred} />
                      </button>
                    )}
                    <button type="button" onClick={() => onAdd(p)} aria-label={amount ? `Sumar otro ${p.name} (hay ${amount})` : `Agregar ${p.name}`}
                      className={`grid size-10 shrink-0 place-items-center rounded-full border transition-colors ${
                        amount ? "border-marca/30 bg-marca/10 text-marca" : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:bg-tinte-marca hover:text-marca"}`}>
                      {amount ? <span className="flex items-center gap-0.5 text-kicker font-bold"><CheckIcon size={12} />{amount}</span> : <PlusIcon size={16} />}
                    </button>
                  </li>
                );
              })}
            </ul>
            {remaining > 0 && (
              <div className="mt-2 flex flex-col items-center gap-1.5 border-t border-linea-fuerte/70 px-3 py-3 text-center">
                <p className="text-xs text-tinta-suave">
                  Mostrando {products.length} de {total.toLocaleString("es-AR")} productos. Usá el buscador para encontrar más rápido.
                </p>
                <button type="button" onClick={loadMore} disabled={loadingMore}
                  className="btn btn-secundario btn-sm text-marca">
                  {loadingMore ? "Cargando…" : `Mostrar ${Math.min(PAGE_SIZE, remaining)} más`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {(search || categoryId || customId) && (
        <div className="border-t border-linea-fuerte px-4 py-2">
          <button type="button" onClick={() => { setSearch(""); setCategoryId(null); setCustomId(null); }}
            className="flex h-9 items-center gap-1 text-xs font-semibold text-tinta-suave hover:text-tinta">
            <CloseIcon size={14} /> Limpiar filtros
          </button>
        </div>
      )}

      <ProductDetail product={detail} onClose={() => setDetail(null)} onAdd={onAdd} />

      {allowCustomCategories && (
        <NewCustomCategoryModal open={creating} existing={custom} onClose={() => setCreating(false)}
          onCreate={async (name) => {
            const result = await createCustomCategoryAction(name);
            if (!result.ok) return result.error;
            if (!result.data) return "No se pudo crear la categoría. Probá de nuevo.";
            const category: CustomCategory = { id: result.data.id, name: result.data.name, productLinks: {} };
            setCustom((prev) => [...prev, category]);
            setCustomId(category.id);
            setCreating(false);
            onToast(`Categoría «${category.name}» creada`);
            return null;
          }} />
      )}
    </section>
  );
}

function NewCustomCategoryModal({ open, existing, onClose, onCreate }: {
  open: boolean; existing: CustomCategory[]; onClose: () => void; onCreate: (name: string) => Promise<string | null>;
}) {
  const ids = useId();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setName(""); setError(null); setPending(false); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const value = name.trim();
    if (value.length < 3) return setError("Usá al menos 3 caracteres.");
    if (value.length > 50) return setError("Máximo 50 caracteres.");
    if (existing.some((c) => c.name.toLowerCase() === value.toLowerCase())) return setError("Ya tenés una categoría con ese nombre.");
    setPending(true);
    const err = await onCreate(value);
    setPending(false);
    if (err) setError(err);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={`${ids}-titulo`}>
      <h2 id={`${ids}-titulo`} className="font-titulo text-[22px] font-extrabold">Nueva categoría personal</h2>
      <p className="text-sm text-tinta-suave">Agrupá lo que comprás siempre, como «Merienda» o «Feria del barrio».</p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id={`${ids}-nombre`} label="Nombre de la categoría" error={error}>
          <input id={`${ids}-nombre`} value={name} maxLength={50} autoFocus placeholder="Ej.: Desayuno de los chicos"
            onChange={(e) => { setName(e.target.value); setError(null); }}
            aria-invalid={!!error || undefined} aria-describedby={error ? `${ids}-nombre-error` : undefined}
            className="input h-12 rounded-control px-3.5" />
        </Field>
        <ModalButtons onCancel={onClose} submitLabel={pending ? "Creando…" : "Crear categoría"} pending={pending} />
      </form>
    </Modal>
  );
}
