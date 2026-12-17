"use client";

import { Tabs as Base } from "@base-ui/react/tabs";
import type { ReactNode } from "react";

export type TabItem = { value: string; label: string; content: ReactNode };

/** Pestañas con indicador que se desliza, como el de la barra de navegación. */
export function Tabs({ label, items, value, onValueChange }: {
  label: string;
  items: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Base.Root value={value} onValueChange={(v) => onValueChange(String(v))} className="flex flex-col gap-3">
      <Base.List aria-label={label} className="relative flex gap-1 self-start border-b border-linea-fuerte">
        {items.map((item) => (
          <Base.Tab key={item.value} value={item.value}
            className="h-10 cursor-pointer px-3 text-sm font-medium text-tinta-suave outline-foco transition-colors hover:text-marca focus-visible:outline-2 data-active:font-bold data-active:text-marca">
            {item.label}
          </Base.Tab>
        ))}
        <Base.Indicator className="absolute -bottom-px left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full bg-marca transition-[translate,width] duration-200 ease-out motion-reduce:transition-none" />
      </Base.List>
      {items.map((item) => (
        <Base.Panel key={item.value} value={item.value} className="outline-foco focus-visible:outline-2">
          {item.content}
        </Base.Panel>
      ))}
    </Base.Root>
  );
}
