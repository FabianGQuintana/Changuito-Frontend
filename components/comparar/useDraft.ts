"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/lib/catalogo";

const STORAGE_KEY = "changuito_lista_rapida_v1";

export type DraftEntry = {
  product: Product;
  amount: number;
};

const EMPTY_DRAFT: DraftEntry[] = [];
const draftListeners = new Set<() => void>();
let cachedDraftRaw: string | null | undefined = undefined;
let cachedDraftSnapshot: DraftEntry[] = EMPTY_DRAFT;

function subscribeDraft(listener: () => void) {
  draftListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    draftListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getDraftSnapshot(): DraftEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedDraftRaw) return cachedDraftSnapshot;
    cachedDraftRaw = raw;
    if (!raw) {
      cachedDraftSnapshot = EMPTY_DRAFT;
      return cachedDraftSnapshot;
    }
    const parsed = JSON.parse(raw) as DraftEntry[];
    cachedDraftSnapshot = Array.isArray(parsed)
      ? parsed.filter((e) => e && e.product && typeof e.product.id === "string" && typeof e.amount === "number" && e.amount > 0)
      : EMPTY_DRAFT;
    return cachedDraftSnapshot;
  } catch {
    return EMPTY_DRAFT;
  }
}

function getServerDraftSnapshot(): DraftEntry[] {
  return EMPTY_DRAFT;
}

export function writeDraft(updater: (prev: DraftEntry[]) => DraftEntry[]) {
  const next = updater(getDraftSnapshot());
  try {
    const serialized = next.length > 0 ? JSON.stringify(next) : "";
    if (serialized) window.localStorage.setItem(STORAGE_KEY, serialized);
    else window.localStorage.removeItem(STORAGE_KEY);
    cachedDraftRaw = serialized || null;
    cachedDraftSnapshot = next;
  } catch {
    cachedDraftSnapshot = next;
  }
  draftListeners.forEach((listener) => listener());
}

/** Lista rápida sin cuenta, guardada en el navegador (y sincronizada entre pestañas). */
export function useDraft(): DraftEntry[] {
  return useSyncExternalStore(subscribeDraft, getDraftSnapshot, getServerDraftSnapshot);
}
