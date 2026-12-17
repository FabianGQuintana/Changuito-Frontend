"use client";

import { Popover as Base } from "@base-ui/react/popover";
import type { ReactNode } from "react";

export const PopoverClose = Base.Close;

/** Detalle corto junto a un dato. Abre al tocar y, con mouse, también al pasar por encima. */
export function Popover({ trigger, triggerLabel, title, children, triggerClassName }: {
  trigger: ReactNode;
  /** Solo si el disparador no tiene texto visible. */
  triggerLabel?: string;
  title: string;
  children: ReactNode;
  triggerClassName?: string;
}) {
  return (
    <Base.Root>
      <Base.Trigger openOnHover delay={200} aria-label={triggerLabel}
        className={triggerClassName ?? "cursor-pointer rounded-chip outline-foco focus-visible:outline-2"}>
        {trigger}
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner sideOffset={8} collisionPadding={12} className="z-50">
          <Base.Popup className="vidrio-denso outline-none max-w-64 origin-(--transform-origin) rounded-control p-3 text-sm text-tinta shadow-lg transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Base.Title className="font-bold">{title}</Base.Title>
            <div className="mt-1 text-meta text-tinta-suave">{children}</div>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
