"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";

/** Elegir una opción entre pocas, con una píldora que se desliza hasta la elegida. */
export function Segmented<T extends string>({ label, options, value, onValueChange }: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  return (
    <ToggleGroup aria-label={label} value={[value]}
      // Volver a tocar la opción elegida no la desmarca: siempre hay una.
      onValueChange={(next) => next.length > 0 && onValueChange(next[next.length - 1] as T)}
      className="relative inline-grid auto-cols-fr grid-flow-col rounded-control border border-linea-fuerte bg-papel p-1">
      <span aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-chip bg-tinte-marca transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }} />
      {options.map((option) => (
        <Toggle key={option.value} value={option.value}
          className="relative h-9 cursor-pointer whitespace-nowrap rounded-chip px-3.5 text-sm font-semibold text-tinta-suave outline-foco transition-colors hover:text-marca focus-visible:outline-2 data-pressed:text-marca">
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
