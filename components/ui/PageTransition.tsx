import { Suspense, ViewTransition, type ReactNode } from "react";

const directional = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" } as const;

/**
 * Envuelve el contenido de una página (no del layout, que persiste): se desliza hacia un lado al avanzar
 * (`transitionTypes={["nav-forward"]}` en el Link) y hacia el otro al volver (`nav-back`).
 * Sin tipo de navegación no anima. Las reglas están en globals.css.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={directional} exit={directional} default="none">
      {children}
    </ViewTransition>
  );
}

/** Suspense cuyo esqueleto sale hacia abajo y cuyo contenido entra hacia arriba. */
export function RevealSuspense({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  return (
    <Suspense fallback={<ViewTransition exit="slide-down" default="none">{fallback}</ViewTransition>}>
      <ViewTransition enter="slide-up" default="none">{children}</ViewTransition>
    </Suspense>
  );
}
