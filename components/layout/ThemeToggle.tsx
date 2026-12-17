"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { THEME_KEY } from "@/lib/theme";

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function apply() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Sin almacenamiento: el modo dura hasta recargar
    }
  }

  /** Revelado circular desde el botón; sin View Transitions o con movimiento reducido, cambio directo. */
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-vt");
    let applied = false;
    const applyOnce = () => { if (!applied) { applied = true; flushSync(apply); } };
    const transition = document.startViewTransition(applyOnce);
    // Si el navegador no llega a pintar (pestaña en segundo plano), el cambio igual se aplica
    setTimeout(() => { applyOnce(); root.classList.remove("theme-vt"); }, 1200);
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 400, easing: "cubic-bezier(.2, .8, .2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => {});
    transition.finished.finally(() => { applyOnce(); root.classList.remove("theme-vt"); }).catch(() => {});
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={dark} aria-label="Modo oscuro" title="Modo oscuro"
      className={`grid size-11 shrink-0 place-items-center rounded-control ${className}`}>
      {dark ? <Sun size={18} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={18} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}
