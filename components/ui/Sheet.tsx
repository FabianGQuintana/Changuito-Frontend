"use client";

import { Drawer } from "@base-ui/react/drawer";
import type { ReactNode } from "react";
import { useIsDesktop } from "@/components/ui/useIsDesktop";

/** Panel secundario: hoja que sube desde abajo en celular (se cierra arrastrando) y lateral en escritorio. */
export function Sheet({ open, onOpenChange, title, description, keepMounted, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Conserva el estado del contenido (búsqueda, filtros) al cerrar. */
  keepMounted?: boolean;
  children: ReactNode;
}) {
  const desktop = useIsDesktop();

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection={desktop ? "right" : "down"}>
      <Drawer.Portal keepMounted={keepMounted}>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/40 opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none" />
        <Drawer.Viewport className={`fixed inset-0 z-50 flex ${desktop ? "justify-end" : "items-end"}`}>
          <Drawer.Popup
            className={`vidrio-denso overflow-y-auto overscroll-contain p-6 text-tinta outline-none transition-transform duration-300 ease-out data-swiping:select-none data-swiping:duration-0 motion-reduce:transition-none ${
              desktop
                ? "h-full w-96 translate-x-(--drawer-swipe-movement-x) rounded-l-hoja data-ending-style:translate-x-full data-starting-style:translate-x-full"
                : "max-h-[85dvh] w-full translate-y-(--drawer-swipe-movement-y) rounded-t-hoja pb-[calc(1.5rem+env(safe-area-inset-bottom))] data-ending-style:translate-y-full data-starting-style:translate-y-full"
            }`}>
            {!desktop && <div aria-hidden="true" className="mx-auto -mt-2 mb-3 h-1 w-10 rounded-full bg-linea-fuerte" />}
            <Drawer.Content className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Drawer.Title className="font-titulo text-xl font-extrabold">{title}</Drawer.Title>
                  {description && <Drawer.Description className="mt-1 text-sm text-tinta-suave">{description}</Drawer.Description>}
                </div>
                <Drawer.Close className="btn btn-secundario btn-sm">Cerrar</Drawer.Close>
              </div>
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
