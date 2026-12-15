"use client";

import { useId, type CSSProperties } from "react";

// Mismo dibujo que components/auth/Changuito.tsx (mismos trazos y colores); acá suma lo que
// necesita para "viajar": marcas en las llantas para que se vea girar la rueda, productos que
// caen en el canasto y ojos que miran hacia donde avanza. Quien lo usa lo mueve desde afuera
// con los atributos data-* (ver StoryScroll.tsx).
const gold = "var(--color-logo-dorado)";
const orange = "var(--color-logo-naranja)";
const ink = "#151313";
const ivory = "#FAF3EB";
const mostaza = "var(--color-mostaza)";
const eye = "M0 0 C0 -67 55 -123 123 -123 C190 -123 239 -67 239 -2 Z";

export function RollingCart({ className }: { className?: string }) {
  const id = useId();

  return (
    <svg className={`overflow-visible ${className ?? ""}`} viewBox="0 0 1240 1140" aria-hidden="true">
      <defs>
        <clipPath id={id}><path d={eye} /></clipPath>
      </defs>
      <g transform="translate(-155 -250)">
        {/* Productos: van detrás del canasto, así asoman por arriba del borde */}
        <g className="story-item" style={{ "--k": 0 } as CSSProperties}>
          <rect x="628" y="345" width="84" height="230" rx="26" fill="var(--color-verde-500)" />
          <rect x="650" y="292" width="40" height="70" rx="10" fill="var(--color-verde-600)" />
          <rect x="628" y="420" width="84" height="56" fill={ivory} opacity=".9" />
        </g>
        <g className="story-item" style={{ "--k": 1 } as CSSProperties}>
          <rect x="1204" y="410" width="82" height="170" rx="10" fill="var(--color-mostaza-200)" transform="rotate(8 1245 495)" />
          <rect x="1214" y="440" width="62" height="40" rx="6" fill="var(--color-logo-naranja)" opacity=".85" transform="rotate(8 1245 495)" />
        </g>
        <g className="story-item" style={{ "--k": 2 } as CSSProperties}>
          <circle cx="742" cy="520" r="56" fill="#C9472B" />
          <path d="M742 466 q8 -30 30 -36" stroke="var(--color-verde-700)" strokeWidth="12" strokeLinecap="round" fill="none" />
        </g>

        <path fill={orange} d="M744 561 L790 414 Q804 367 851 373 L1150 417 Q1207 426 1195 484 L1177 561 Z" />
        <path fill={gold} d="M480 561 L421 428 Q414 412 395 412 H259 A52.5 52.5 0 0 1 259 307 H451 Q487 307 502 340 L600 561 H1293 C1328 561 1351 594 1338 625 L1171 998 Q1145 1052 1081 1052 H585 Q533 1052 508 1003 L343 629 C327 594 352 561 387 561 Z" />

        {/* Ojos abiertos (la pupila se corre según hacia dónde avanza) */}
        <g className="story-ojos">
          {[575, 879].map((x) => (
            <g key={x} transform={`translate(${x} 815)`}>
              <g className="cart-blink" clipPath={`url(#${id})`}>
                <path d={eye} fill={ivory} />
                <circle data-pupila cx="210" cy="0" r="120" fill={ink} className="story-pupila" />
              </g>
            </g>
          ))}
        </g>
        {/* Ojos de alegría: aparecen en el último capítulo */}
        <g className="story-ojos-felices" fill="none" stroke={ink} strokeWidth="24" strokeLinecap="round">
          {[694, 999].map((x) => <path key={x} d={`M${x - 78} 790 Q${x} 680 ${x + 78} 790`} />)}
        </g>

        {[596, 1073].map((x, i) => (
          <g key={x}>
            <path fill={gold} d={i ? "M996 994 H1076 L1045 1043 L1097 1176 H1023 L968 1043 Z" : "M605 994 H685 L705 1043 L647 1176 H570 L625 1043 Z"} />
            <g data-rueda className="story-rueda">
              <circle cx={x} cy="1231" r="100.5" fill={ink} />
              {/* Marcas de la llanta: sin esto la rueda es un círculo liso y no se ve girar */}
              <circle cx={x} cy="1231" r="72" fill="none" stroke={ivory} strokeOpacity=".28" strokeWidth="12" strokeDasharray="30 26" />
              <circle cx={x} cy="1231" r="37" fill={mostaza} />
              <rect x={x - 6} y="1199" width="12" height="20" rx="6" fill={ink} opacity=".55" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
