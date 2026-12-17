"use client";

import { Slider as Base } from "@base-ui/react/slider";

/** Control deslizante de un valor, con etiqueta, valor legible y marcas opcionales. */
export function Slider({ label, value, onValueChange, min, max, step = 1, format = String, formatMark = format, marks }: {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  formatMark?: (value: number) => string;
  marks?: number[];
}) {
  return (
    <Base.Root value={value} onValueChange={(v) => onValueChange(v as number)} min={min} max={max} step={step}
      thumbAlignment="edge" className="flex w-full flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <Base.Label className="font-semibold text-tinta-suave">{label}</Base.Label>
        <Base.Value className="font-bold tabular-nums text-marca">{() => format(value)}</Base.Value>
      </div>
      <Base.Control className="flex h-11 w-full cursor-pointer touch-none items-center select-none">
        <Base.Track className="h-1.5 w-full rounded-full bg-hundido">
          <Base.Indicator className="rounded-full bg-marca" />
          <Base.Thumb getAriaValueText={() => format(value)}
            className="size-6 rounded-full border-2 border-marca bg-papel shadow-sm outline-foco has-focus-visible:outline-2 has-focus-visible:outline-offset-2" />
        </Base.Track>
      </Base.Control>
      {marks && (
        <div aria-hidden="true" className="relative h-4 text-kicker tabular-nums text-tinta-suave">
          {marks.map((mark) => {
            const pct = ((mark - min) / (max - min)) * 100;
            return (
              <span key={mark} className="absolute whitespace-nowrap" style={{ left: `${pct}%`, translate: `-${pct}% 0` }}>
                {formatMark(mark)}
              </span>
            );
          })}
        </div>
      )}
    </Base.Root>
  );
}
