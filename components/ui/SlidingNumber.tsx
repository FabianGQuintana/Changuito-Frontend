const DIGITS = "0123456789";

/** Texto con cifras que ruedan al cambiar (totales y ahorro). Solo CSS. */
export function SlidingNumber({ value, className }: { value: string; className?: string }) {
  const chars = [...value];

  return (
    <span className={`tabular-nums ${className ?? ""}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex h-[1.2em] overflow-hidden align-bottom leading-[1.2em] whitespace-pre">
        {chars.map((char, i) => {
          // La posición se cuenta desde la derecha: las unidades siguen siendo las unidades al sumar cifras.
          const key = chars.length - i;
          if (!DIGITS.includes(char)) return <span key={key}>{char}</span>;
          return (
            <span key={key} className="relative inline-block">
              <span className="invisible">0</span>
              <span className="absolute inset-x-0 top-0 flex flex-col text-center transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{ transform: `translateY(-${Number(char) * 1.2}em)` }}>
                {[...DIGITS].map((d) => <span key={d}>{d}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
