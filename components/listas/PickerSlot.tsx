"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Sheet } from "@/components/ui/Sheet";

const QUERY = "(min-width: 1024px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** El buscador de productos: columna al costado desde lg; antes, una hoja que se abre a pedido. */
export function PickerSlot({ open, onOpenChange, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  // En el servidor se asume escritorio: la columna ya viene con `hidden lg:flex`.
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);

  if (wide) return <div className="hidden flex-col gap-4 lg:sticky lg:top-6 lg:flex">{children}</div>;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Agregar productos" keepMounted>
      {children}
    </Sheet>
  );
}
