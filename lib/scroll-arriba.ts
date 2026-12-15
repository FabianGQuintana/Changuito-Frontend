"use client";

import { useLayoutEffect } from "react";

/**
 * Next mantiene el scroll al navegar si la página nueva queda visible: desde el final de una lista larga,
 * "Mi cuenta" (corta) se abría a mitad de página. Los links de navegación global marcan el salto con
 * `onNavigate={marcarIrArriba}` y el layout sube al tope cuando cambia la ruta. Atrás/adelante no pasan
 * por onNavigate, así que conservan su posición.
 */
let irArriba = false;

export function marcarIrArriba() {
  irArriba = true;
}

export function useIrArribaAlNavegar(pathname: string) {
  useLayoutEffect(() => {
    if (!irArriba) return;
    irArriba = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
}
