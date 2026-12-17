"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Si la media query se cumple. En el servidor devuelve `serverValue`. */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

/** Corte md de Tailwind. En el servidor se asume celular. */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 768px)");
}
