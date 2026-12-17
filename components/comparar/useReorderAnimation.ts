"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

/** Cuando cambia el orden, cada elemento se desliza desde donde estaba (FLIP, solo transform). */
export function useReorderAnimation(order: string) {
  const nodes = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());
  const container = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    nodes.current.forEach((el, id) => tops.current.set(id, el.offsetTop));
  }, []);

  // Al abrir o cerrar un detalle cambian las posiciones sin que cambie el orden.
  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [measure]);

  useLayoutEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.current.forEach((el, id) => {
        const from = tops.current.get(id);
        const offset = from === undefined ? 0 : from - el.offsetTop;
        if (offset) {
          el.animate([{ transform: `translateY(${offset}px)` }, { transform: "none" }],
            { duration: 350, easing: "cubic-bezier(.2,.8,.2,1)" });
        }
      });
    }
    tops.current.forEach((_, id) => {
      if (!nodes.current.has(id)) tops.current.delete(id);
    });
    measure();
  }, [order, measure]);

  const register = useCallback((id: string) => (el: HTMLElement | null) => {
    if (!el) return;
    nodes.current.set(id, el);
    return () => {
      nodes.current.delete(id);
    };
  }, []);

  return { container, register };
}
