"use client";

import type { ReactNode } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { useMediaQuery } from "@/components/ui/useIsDesktop";

/** El buscador de productos: columna al costado desde lg; antes, una hoja que se abre a pedido. */
export function PickerSlot({ open, onOpenChange, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  // En el servidor se asume escritorio: la columna ya viene con `hidden lg:flex`.
  const wide = useMediaQuery("(min-width: 1024px)", true);

  if (wide) return <div className="hidden flex-col gap-4 lg:sticky lg:top-6 lg:flex">{children}</div>;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Agregar productos" keepMounted>
      {children}
    </Sheet>
  );
}
