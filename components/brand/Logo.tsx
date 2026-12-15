"use client";

import { useId } from "react";

// Mismo dibujo exacto que el Changuito del hero (components/auth/Changuito.tsx):
// mismos paths, mismos colores, solo sin las patas en movimiento ni la máquina de
// estados (acá siempre está "mirando", en reposo). Se reutiliza tal cual para que
// el logo y el personaje grande sean, literalmente, el mismo dibujo.
const gold = "var(--color-logo-dorado)";
const orange = "var(--color-logo-naranja)";
const ink = "#151313";
const ivory = "#FAF3EB";
const mostaza = "var(--color-mostaza)";
const eye = "M0 0 C0 -67 55 -123 123 -123 C190 -123 239 -67 239 -2 Z";

export type LogoVariant = "color" | "mono";

export function LogoMark({
  size = 28,
  variant = "color",
  animated = false,
  className,
}: {
  size?: number;
  variant?: LogoVariant;
  animated?: boolean;
  className?: string;
}) {
  const id = useId();
  const mono = variant === "mono";

  return (
    <svg width={size} height={size} viewBox="0 0 1240 1140" role="img" aria-label="Changuito" className={className}>
      <defs>
        <clipPath id={id}><path d={eye} /></clipPath>
      </defs>
      <g transform="translate(-155 -250)">
        <path fill={mono ? "currentColor" : orange} fillOpacity={mono ? 0.55 : 1}
          d="M744 561 L790 414 Q804 367 851 373 L1150 417 Q1207 426 1195 484 L1177 561 Z" />
        <path fill={mono ? "currentColor" : gold}
          d="M480 561 L421 428 Q414 412 395 412 H259 A52.5 52.5 0 0 1 259 307 H451 Q487 307 502 340 L600 561 H1293 C1328 561 1351 594 1338 625 L1171 998 Q1145 1052 1081 1052 H585 Q533 1052 508 1003 L343 629 C327 594 352 561 387 561 Z" />
        {[575, 879].map((x) => (
          <g key={x} transform={`translate(${x} 815)`}>
            <g className={animated ? "cart-blink" : undefined} clipPath={`url(#${id})`}>
              <path d={eye} fill={mono ? "currentColor" : ivory} fillOpacity={mono ? 0.3 : 1} />
              <circle className={animated ? "cart-look" : undefined} cx="210" cy="0" r="120" fill={mono ? "currentColor" : ink} />
            </g>
          </g>
        ))}
        {[596, 1073].map((x, i) => {
          const pivot = (x + (i ? 999 : 694)) / 2;
          return (
            <g key={x} transform={`translate(${pivot} 994)`}>
              <g transform={`translate(${-pivot} -994)`}>
                <path fill={mono ? "currentColor" : gold}
                  d={i ? "M996 994 H1076 L1045 1043 L1097 1176 H1023 L968 1043 Z" : "M605 994 H685 L705 1043 L647 1176 H570 L625 1043 Z"} />
                <circle cx={x} cy="1231" r="100.5" fill={mono ? "currentColor" : ink} />
                {!mono && <circle cx={x} cy="1231" r="37" fill={mostaza} />}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Isotipo + wordmark, para la navbar y la barra del admin. */
export function Logo({
  size = 28,
  variant = "color",
  animated = false,
  withWordmark = true,
  wordmarkClassName,
  className,
}: {
  size?: number;
  variant?: LogoVariant;
  animated?: boolean;
  withWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <LogoMark size={size} variant={variant} animated={animated} />
      {withWordmark && (
        <span
          className={`font-titulo text-xl font-extrabold ${wordmarkClassName ?? ""}`}
          style={{ letterSpacing: "-0.02em" }}
        >
          Changuito
        </span>
      )}
    </span>
  );
}
