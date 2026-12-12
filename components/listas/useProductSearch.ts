"use client";

import { useEffect, useState, useRef } from "react";
import type { Product, Category } from "@/lib/catalogo";

type UseProductSearchReturn = {
  search: string;
  setSearch: (v: string) => void;
  categoryId: string | null;
  setCategoryId: (v: string | null) => void;
  unfilteredProducts: Product[];
  setUnfilteredProducts: (v: Product[]) => void;
  remoteProducts: Product[];
  setRemoteProducts: (v: Product[]) => void;
  remoteTotal: number;
  setRemoteTotal: (v: number) => void;
  loading: boolean;
  setLoading: (v: boolean) => void;
  loadingMore: boolean;
  setLoadingMore: (v: boolean) => void;
  products: Product[];
  total: number;
  isLoading: boolean;
  loadMore: () => void;
};

/**
 * Hook compartido para la búsqueda y filtrado de productos en ProductPicker.
 * Encapsula la lógica de fetch paginado, categorías y estados remotos.
 */
export function useProductSearch(
  initialProducts: Product[],
  totalProducts: number,
  categories: Category[],
): UseProductSearchReturn {
  const PAGE_SIZE = 40;

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [unfilteredProducts, setUnfilteredProducts] = useState<Product[]>(initialProducts);
  const [remoteProducts, setRemoteProducts] = useState<Product[]>([]);
  const [remoteTotal, setRemoteTotal] = useState<number>(totalProducts);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const isFiltered = search.trim() !== "" || categoryId !== null;
  const products = isFiltered ? remoteProducts : unfilteredProducts;
  const total = isFiltered ? remoteTotal : totalProducts;
  const isLoading = isFiltered && loading;

  // Búsqueda paginada en servidor
  useEffect(() => {
    const trimmed = search.trim();
    if (!trimmed && !categoryId) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: "0" });
        if (trimmed) params.set("q", trimmed);
        if (categoryId) params.set("categoryId", categoryId);
        const res = await fetch(`/api/catalogo/productos?${params.toString()}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as { items: Product[]; total: number };
        setRemoteProducts(data.items);
        setRemoteTotal(data.total);
      } catch {
        // Ignoramos aborts al seguir escribiendo
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, categoryId]);

  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(products.length),
      });
      if (search.trim()) params.set("q", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      const res = await fetch(`/api/catalogo/productos?${params.toString()}`);
      if (!res.ok) return;
      const data = (await res.json()) as { items: Product[]; total: number };
      const appendUnique = (prev: Product[]) => {
        const seen = new Set(prev.map((p) => p.id));
        const next = [...prev];
        for (const item of data.items) {
          if (!seen.has(item.id)) next.push(item);
        }
        return next;
      };
      if (isFiltered) {
        setRemoteProducts(appendUnique);
        setRemoteTotal(data.total);
      } else {
        setUnfilteredProducts(appendUnique);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  return {
    search,
    setSearch,
    categoryId,
    setCategoryId,
    unfilteredProducts,
    setUnfilteredProducts,
    remoteProducts,
    setRemoteProducts,
    remoteTotal,
    setRemoteTotal,
    loading,
    setLoading,
    loadingMore,
    setLoadingMore,
    products,
    total,
    isLoading,
    loadMore,
  };
}