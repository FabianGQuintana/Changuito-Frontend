import type { CSSProperties, ReactNode } from "react";
import { CheckIcon, ClockIcon, MapPinIcon, StoreIcon } from "@/components/ui/Icons";

/*
 * Las 4 maquetas de "El viaje del changuito". No tienen estado: cada una lee `--cp` (de 0 a 1,
 * el avance de su capítulo) que StoryScroll escribe en el contenedor, y el CSS (clases story-*
 * en app/globals.css) decide qué aparece, cuánto crece una barra o cuánto se imprimió el ticket.
 * Los valores son ilustrativos y así lo aclara la historia debajo de las maquetas.
 */

const at = (value: number) => ({ "--at": value }) as CSSProperties;

function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="story-maqueta w-full rounded-[22px] border border-linea bg-papel p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="font-titulo text-[15px] font-extrabold">{title}</p>
        {aside}
      </div>
      {children}
    </div>
  );
}

const ITEMS = [
  { name: "Leche entera 1 L", qty: "x2", color: "bg-verde-100" },
  { name: "Yerba mate 1 kg", qty: "x1", color: "bg-mostaza-100" },
  { name: "Arroz largo fino 1 kg", qty: "x2", color: "bg-verde-100" },
  { name: "Aceite de girasol 1,5 L", qty: "x1", color: "bg-mostaza-100" },
  { name: "Fideos tirabuzón 500 g", qty: "x3", color: "bg-verde-100" },
];

export function ListCard() {
  return (
    <Card title="Compra del mes" aside={<span className="chip chip-marca">5 productos</span>}>
      <ul className="flex flex-col gap-1.5">
        {ITEMS.map((item, i) => (
          <li key={item.name} className="story-aparece flex items-center gap-3 rounded-control px-2 py-1.5" style={at(0.04 + i * 0.11)}>
            <span className={`size-7 shrink-0 rounded-control ${item.color}`} />
            <span className="flex-1 truncate text-sm font-medium">{item.name}</span>
            <span className="text-xs tabular-nums text-tinta-suave">{item.qty}</span>
            <span className="grid size-5 place-items-center rounded-full bg-marca-relleno text-white">
              <CheckIcon size={12} strokeWidth={3} />
            </span>
          </li>
        ))}
      </ul>
      <div className="story-aparece mt-4 border-t border-divisor pt-3" style={at(0.62)}>
        <div className="flex items-baseline justify-between text-xs text-tinta-suave">
          <span>Presupuesto de referencia</span>
          <span className="tabular-nums"><b className="text-tinta">$ 32.400</b> de $ 45.000</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-hundido">
          <div className="story-barra h-full rounded-full bg-marca-relleno" style={{ ...at(0.62), "--hasta": 0.72 } as CSSProperties} />
        </div>
      </div>
    </Card>
  );
}

const STORES = [
  { name: "Súper Costanera", total: "$ 28.950", value: 0.87, best: true },
  { name: "Mercado Centro", total: "$ 30.120", value: 0.9 },
  { name: "Autoservicio Sur", total: "$ 31.780", value: 0.95, missing: 2 },
  { name: "Hiper Norte", total: "$ 33.330", value: 1 },
];

export function CompareCard() {
  return (
    <Card title="Total de tu lista" aside={<span className="text-xs text-tinta-suave">4 comercios · 10 km</span>}>
      <ul className="flex flex-col gap-3">
        {STORES.map((store, i) => (
          <li
            key={store.name}
            className={`story-aparece rounded-control px-3 py-2.5 ${store.best ? "story-ganador" : ""}`}
            style={at(0.05 + i * 0.1)}
          >
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="flex min-w-0 items-center gap-2 font-semibold">
                <StoreIcon size={15} className="shrink-0 text-tinta-suave" />
                <span className="truncate">{store.name}</span>
                {store.best && <span className="story-aparece chip chip-marca" style={at(0.7)}>Más barato</span>}
                {store.missing && <span className="chip chip-alerta">Faltan {store.missing}</span>}
              </span>
              <span className="font-titulo font-extrabold tabular-nums">{store.total}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-hundido">
              <div
                className={`story-barra h-full rounded-full ${store.best ? "bg-marca-relleno" : "bg-linea-vacio"}`}
                style={{ ...at(0.1 + i * 0.1), "--hasta": store.value } as CSSProperties}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function MapCard() {
  const pins = [
    { x: 64, y: 64 },
    { x: 318, y: 70 },
    { x: 350, y: 140 },
  ];
  return (
    <Card title="Cerca tuyo" aside={<span className="chip chip-acento">Solo abiertos</span>}>
      <div className="relative overflow-hidden rounded-2xl bg-hundido">
        <svg viewBox="0 0 400 230" className="block h-auto w-full" aria-hidden="true">
          {/* El río arriba y la cuadrícula de calles de Corrientes, un poco girada */}
          <path d="M0 0 H400 V26 C300 44 140 16 0 38 Z" fill="var(--story-rio)" />
          <g stroke="var(--linea-fuerte)" strokeWidth="7" strokeLinecap="round" transform="rotate(-8 200 115)">
            {[40, 100, 160, 220, 280, 340].map((x) => <line key={x} x1={x} y1="-20" x2={x} y2="260" />)}
            {[60, 120, 180].map((y) => <line key={y} x1="-20" y1={y} x2="420" y2={y} />)}
          </g>
          {/* El recorrido: se dibuja a medida que avanza el capítulo */}
          <path
            className="story-ruta"
            d="M110 134 L172 126 L166 82 L232 74 L240 92"
            fill="none"
            stroke="var(--marca)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
          {pins.map((pin, i) => (
            <g key={i} className="story-aparece" style={at(0.05 + i * 0.08)}>
              <circle cx={pin.x} cy={pin.y} r="9" fill="var(--linea-vacio)" stroke="var(--papel)" strokeWidth="3" />
            </g>
          ))}
          <g className="story-aparece" style={at(0.3)}>
            <circle cx="240" cy="92" r="22" fill="var(--marca)" opacity=".18" className="story-pulso" />
            <circle cx="240" cy="92" r="12" fill="var(--marca)" stroke="var(--papel)" strokeWidth="3" />
          </g>
          {/* Vos */}
          <circle cx="110" cy="134" r="16" fill="var(--color-mostaza)" opacity=".25" />
          <circle cx="110" cy="134" r="8" fill="var(--color-mostaza)" stroke="var(--papel)" strokeWidth="3" />
        </svg>
        <div
          className="story-aparece absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-control border border-linea bg-papel px-3 py-2 text-xs"
          style={at(0.6)}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tinte-marca text-marca"><MapPinIcon size={15} /></span>
          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm">Súper Costanera</b>
            <span className="text-tinta-suave">1,2 km · </span>
            <span className="inline-flex items-center gap-1 font-semibold text-marca"><ClockIcon size={12} /> Abierto hasta 21 h</span>
          </span>
        </div>
      </div>
    </Card>
  );
}

export function SavingsCard() {
  return (
    // La sombra va en un contenedor aparte: la máscara del borde dentado la cortaría
    <div className="story-ticket-sombra relative">
    <div className="story-ticket relative w-full rounded-t-[22px] bg-papel px-6 pb-9 pt-6 font-mono text-sm">
      <p className="text-center font-titulo text-[15px] font-extrabold">Tu compra, comparada</p>
      <p className="mt-1 text-center text-xs text-tinta-suave">5 productos · 9 unidades</p>
      <div className="my-4 border-t border-dashed border-linea-fuerte" />
      <dl className="flex flex-col gap-2 tabular-nums">
        <div className="flex justify-between gap-4"><dt className="text-tinta-suave">En Hiper Norte</dt><dd>$ 33.330</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-tinta-suave">En Súper Costanera</dt><dd>$ 28.950</dd></div>
      </dl>
      <div className="my-4 border-t border-dashed border-linea-fuerte" />
      <div className="flex items-end justify-between gap-4">
        <span className="font-sans text-sm font-semibold">Ahorrás</span>
        <span className="font-titulo text-3xl font-extrabold text-marca tabular-nums sm:text-4xl">
          $ <span data-ahorro>4.380</span>
        </span>
      </div>
      <p className="mt-1 text-right font-sans text-xs font-semibold text-marca">13 % menos que el más caro</p>
    </div>
      <span
        className="story-sello absolute right-4 top-4 rounded-control border-2 border-marca bg-papel px-2 py-0.5 font-titulo text-xs font-extrabold uppercase tracking-wider text-marca"
        aria-hidden="true"
      >
        Listo
      </span>
    </div>
  );
}

export const STORY_CARDS = [ListCard, CompareCard, MapCard, SavingsCard];
