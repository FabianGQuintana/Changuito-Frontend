"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { ChevronDownIcon } from "@/components/ui/Icons";

/** Bloque que se despliega con altura animada. */
export function Disclosure({ summary, children, open, onOpenChange }: {
  summary: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <Collapsible.Root open={open} onOpenChange={onOpenChange} className="tarjeta overflow-hidden p-0">
      <Collapsible.Trigger
        className="group flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left outline-foco focus-visible:outline-2 focus-visible:-outline-offset-2">
        <span className="min-w-0 flex-1">{summary}</span>
        <ChevronDownIcon size={16}
          className="shrink-0 text-tinta-suave transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>
      <Collapsible.Panel
        className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="border-t border-linea-fuerte p-4">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
