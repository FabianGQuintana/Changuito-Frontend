"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ComponentType } from "react";
import { RollingCart } from "@/components/landing/RollingCart";
import { STORY_CARDS } from "@/components/landing/StoryCards";
import {
  AlertIcon,
  BasketIcon,
  ClockIcon,
  FlagIcon,
  FolderIcon,
  MapPinIcon,
  StoreIcon,
  TagIcon,
  TrendDownIcon,
  WalletIcon,
} from "@/components/ui/Icons";

type Fact = [ComponentType<{ size?: number }>, string];

const CHAPTERS: { stop: string; kicker: string; title: string; text: string; facts: Fact[] }[] = [
  {
    stop: "Tu lista",
    kicker: "Armá tu lista",
    title: "Tu compra de siempre, en una lista.",
    text: "Buscá en el catálogo y sumá tus productos habituales. Usala sin cuenta o guardala con presupuesto y categorías propias.",
    facts: [[BasketIcon, "Sin registrarte"], [WalletIcon, "Presupuesto de referencia"], [FolderIcon, "Categorías propias"]],
  },
  {
    stop: "Precios",
    kicker: "Compará",
    title: "El total de tu lista, súper por súper.",
    text: "Sumamos tu lista completa en cada comercio con los últimos precios publicados y te avisamos si a alguno le faltan productos.",
    facts: [[TagIcon, "Precios SEPA y carga manual"], [AlertIcon, "Faltantes a la vista"], [TrendDownIcon, "Del más barato al más caro"]],
  },
  {
    stop: "Mapa",
    kicker: "Ubicá",
    title: "El que más te conviene, también en el mapa.",
    text: "Mirá dónde queda cada comercio, si está abierto ahora y a qué distancia lo tenés.",
    facts: [[MapPinIcon, "Comercios de Corrientes"], [ClockIcon, "Horarios y “solo abiertos”"], [StoreIcon, "Filtro por cadena"]],
  },
  {
    stop: "Ahorro",
    kicker: "Ahorrá",
    title: "Sabés cuánto ahorrás antes de salir.",
    text: "Ves la diferencia contra el más caro y elegís dónde comprar. ¿Un precio no coincide en góndola? Lo reportás y lo revisamos.",
    facts: [[WalletIcon, "Ahorro frente al más caro"], [FlagIcon, "Reportá precios incorrectos"]],
  },
];

const SAVINGS = 4380;
const WEIGHTS = [1.5, 1, 1, 1];
const WEIGHT_START = WEIGHTS.map((_, i) => WEIGHTS.slice(0, i).reduce((a, b) => a + b, 0));
const WEIGHT_TOTAL = WEIGHTS.reduce((a, b) => a + b, 0);
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const media = window.matchMedia(reducedQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
}

function ChapterText({ chapter, index }: { chapter: (typeof CHAPTERS)[number]; index: number }) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <p className="flex items-center gap-2 font-titulo text-sm font-bold text-marca">
        <span className="tabular-nums">0{index + 1}</span>
        <span className="h-px w-6 bg-current opacity-40" />
        {chapter.kicker}
      </p>
      <h3 className="font-titulo text-[28px] font-extrabold leading-[1.1] sm:text-5xl" style={{ letterSpacing: "-0.02em" }}>
        {chapter.title}
      </h3>
      <p className="max-w-md text-[15px] leading-relaxed text-tinta-suave sm:text-lg">{chapter.text}</p>
      <ul className="mt-2 flex flex-wrap gap-2 max-sm:hidden">
        {chapter.facts.map(([Icon, label]) => (
          <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-linea bg-papel px-3 py-1.5 text-[13px] font-medium">
            <span className="text-marca"><Icon size={15} /></span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * "El viaje del changuito" (rediseño v2, segunda pasada de la fase 6). Una escena fija
 * (position: sticky) dentro de un bloque alto: el changuito rueda por una ruta con 4 paradas y
 * en cada una frena mientras se arma su maqueta. Todo lo que se mueve lo escribe un solo bucle
 * de requestAnimationFrame como variables CSS y transforms (sin re-renders de React ni librerías).
 * Con `prefers-reduced-motion` se muestra una versión apilada y quieta.
 */
export function StoryScroll() {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const road = roadRef.current;
    const cart = cartRef.current;
    if (reduced || !root || !road || !cart) return;

    const wheels = Array.from(root.querySelectorAll<SVGGElement>("[data-rueda]"));
    const pupils = Array.from(root.querySelectorAll<SVGCircleElement>("[data-pupila]"));
    const stops = Array.from(root.querySelectorAll<HTMLElement>("[data-parada]"));
    const savings = root.querySelector<HTMLElement>("[data-ahorro]");
    const money = new Intl.NumberFormat("es-AR");

    let raf = 0;
    let lastX: number | null = null;
    let tilt = 0;
    let lookLeft = false;
    let lastSeg = -1;
    // Solo se escribe lo que cambió: cada setProperty sobre la raíz invalida el estilo de toda la escena
    const lastCp: string[] = [];
    let lastFeliz = "";
    let lastLook: boolean | null = null;
    let lastMoney = "";

    const frame = () => {
      raf = 0;
      // El avance arranca apenas la sección asoma por abajo (no recién cuando se fija): así,
      // mientras sube desde el hero, el changuito ya entra rodando y la primera maqueta se arma,
      // en vez de mostrar una tarjeta vacía. Termina justo cuando la escena se suelta.
      const p = clamp((window.innerHeight - root.getBoundingClientRect().top) / root.offsetHeight);
      // El capítulo 1 pesa más: parte de su tramo se recorre mientras la sección todavía sube
      // y le tiene que quedar una pausa para leerlo una vez fija.
      const at = p * WEIGHT_TOTAL;
      let seg = 0;
      while (seg < 3 && at >= WEIGHT_START[seg + 1]) seg++;
      const t = clamp((at - WEIGHT_START[seg]) / WEIGHTS[seg]);

      // Avance de cada maqueta: las anteriores completas, las siguientes en cero
      const cps = CHAPTERS.map((_, i) => (i < seg ? 1 : i > seg ? 0 : clamp((t - 0.12) / 0.68)));
      cps.forEach((cp, i) => {
        const value = cp.toFixed(3);
        if (lastCp[i] === value) return;
        lastCp[i] = value;
        root.style.setProperty(`--cp${i}`, value);
        if (i === 0) root.style.setProperty("--llenado", value);
      });

      // El changuito viaja en el primer 30% de cada capítulo y después frena en su parada
      const cartW = cart.offsetWidth;
      const span = road.clientWidth - cartW;
      const stopX = (i: number) => (i / 3) * span;
      const from = seg === 0 ? -cartW * 1.3 : stopX(seg - 1);
      const x = from + (stopX(seg) - from) * easeInOut(clamp(t / 0.3));

      const v = lastX === null ? 0 : x - lastX;
      lastX = x;
      if (v < -0.5) lookLeft = true;
      else if (v > 0.5) lookLeft = false;
      tilt += (clamp(v * 0.3, -5, 5) - tilt) * 0.22;

      cart.style.transform = `translateX(${x.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      // La rueda gira lo que recorrió: ángulo = distancia / radio (en px de pantalla)
      const radius = cartW * (100.5 / 1240);
      const angle = (x / radius) * (180 / Math.PI);
      wheels.forEach((w) => { w.style.transform = `rotate(${angle.toFixed(1)}deg)`; });
      if (lookLeft !== lastLook) {
        lastLook = lookLeft;
        pupils.forEach((pupil) => { pupil.style.transform = lookLeft ? "translateX(-166px)" : ""; });
      }
      root.style.setProperty("--avance", `${Math.max(0, x + cartW / 2).toFixed(1)}px`);

      if (seg !== lastSeg) {
        lastSeg = seg;
        root.dataset.capitulo = String(seg);
        stops.forEach((stop, i) => stop.toggleAttribute("data-pasada", i <= seg));
      }
      const feliz = String(seg === 3 && cps[3] > 0.55);
      if (feliz !== lastFeliz) { lastFeliz = feliz; root.dataset.feliz = feliz; }
      if (savings) {
        const text = money.format(Math.round(SAVINGS * cps[3]));
        if (text !== lastMoney) { lastMoney = text; savings.textContent = text; }
      }

      // Sigue unos cuadros más después de soltar el scroll, hasta que se endereza
      if (Math.abs(tilt) > 0.05) raf = requestAnimationFrame(frame);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

    frame();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <section aria-labelledby="historia-titulo" className="story mx-auto flex w-full max-w-[1160px] flex-col gap-16 px-6 py-16">
        <h2 id="historia-titulo" className="sr-only">Cómo funciona Changuito</h2>
        {CHAPTERS.map((chapter, i) => {
          const Card = STORY_CARDS[i];
          return (
            <div key={chapter.stop} className="grid items-center gap-8 lg:grid-cols-2" style={{ "--cp": 1 } as CSSProperties}>
              <ChapterText chapter={chapter} index={i} />
              <div className="mx-auto w-full max-w-[440px]"><Card /></div>
            </div>
          );
        })}
        <p className="text-center text-xs text-tinta-suave">Comercios y precios de ejemplo, solo para ilustrar.</p>
      </section>
    );
  }

  return (
    <section ref={rootRef} aria-labelledby="historia-titulo" data-capitulo="0" className="story relative h-[500vh]">
      <h2 id="historia-titulo" className="sr-only">Cómo funciona Changuito</h2>
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div aria-hidden="true" className="story-mancha" />

        <div className="relative mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 content-center items-center gap-4 px-6 pt-[72px] sm:gap-6 sm:pt-24 lg:grid-cols-2 lg:gap-16">
          <div className="grid">
            {CHAPTERS.map((chapter, i) => (
              <div key={chapter.stop} data-i={i} className="story-panel [grid-area:1/1]">
                <ChapterText chapter={chapter} index={i} />
              </div>
            ))}
          </div>
          <div className="story-maquetas mx-auto grid w-full max-w-[440px]">
            {STORY_CARDS.map((Card, i) => (
              <div
                key={i}
                data-i={i}
                aria-hidden="true"
                className="story-panel self-center [grid-area:1/1]"
                style={{ "--cp": `var(--cp${i})` } as CSSProperties}
              >
                <Card />
              </div>
            ))}
            <p className="mt-3 text-center text-[11px] text-tinta-suave [grid-area:2/1]">Comercios y precios de ejemplo, solo para ilustrar.</p>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[1160px] px-6 pb-4 max-md:pb-[88px]">
          <div ref={roadRef} className="relative h-[150px] max-sm:h-[96px]">
            <div aria-hidden="true" className="absolute inset-x-0 bottom-[34px] border-t-2 border-dashed border-linea-fuerte" />
            <div aria-hidden="true" className="story-avance absolute bottom-[34px] left-0 h-0.5 -translate-y-full rounded-full bg-marca" />
            <ol className="contents">
              {CHAPTERS.map((chapter, i) => (
                <li key={chapter.stop} data-parada className="story-parada" style={{ "--i": i } as CSSProperties}>
                  <span className="story-parada-punto" />
                  <span className="story-parada-texto">{chapter.stop}</span>
                </li>
              ))}
            </ol>
            <div ref={cartRef} className="story-carro">
              <RollingCart className="h-auto w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
