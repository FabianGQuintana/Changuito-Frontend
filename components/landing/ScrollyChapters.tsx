"use client";

import { useEffect, useRef, useState } from "react";
import { Changuito, type ChanguitoState } from "@/components/auth/Changuito";
import { BasketIcon, ClockIcon, MapPinIcon, WalletIcon } from "@/components/ui/Icons";

type Chapter = {
  n: string;
  title: string;
  text: string;
  tint: string;
  dark?: boolean;
  cartState: ChanguitoState;
};

const CHAPTERS: Chapter[] = [
  { n: "01", title: "Armá tu lista", text: "Agregá tus productos habituales, con o sin cuenta.", tint: "bg-papel-suave", cartState: "idle" },
  { n: "02", title: "Compará", text: "Calculamos el total de tu lista en cada súper de Corrientes.", tint: "bg-verde-50", cartState: "idle" },
  { n: "03", title: "Ubicá", text: "Mirá cuál está más cerca y a qué hora abre.", tint: "bg-mostaza-50", cartState: "idle" },
  { n: "04", title: "Ahorrá", text: "Sabé cuánto ahorrás antes de salir de casa.", tint: "bg-verde-700", dark: true, cartState: "happy" },
];

/**
 * "El viaje del changuito": 4 capítulos, cada uno `position: sticky` dentro de un bloque
 * alto, para que se vaya quedando fijo mientras se scrollea su propio alto (sin librerías).
 * Con `prefers-reduced-motion` se apilan como secciones normales (ver app/globals.css).
 */
export function ScrollyChapters() {
  const refs = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = refs.current.indexOf(entry.target as HTMLElement);
          if (i !== -1) setActive(i);
        }
      },
      { threshold: 0, rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col">
      {CHAPTERS.map((chapter, i) => {
        const isActive = active === i;
        return (
          <section
            key={chapter.n}
            ref={(el) => { refs.current[i] = el; }}
            className="chapter relative h-[100vh] max-sm:h-[68vh]"
          >
            <div
              className={`chapter-sticky sticky top-0 flex h-screen max-sm:h-[68vh] items-center justify-center overflow-hidden ${chapter.tint} ${
                chapter.dark ? "text-crema" : "text-tinta"
              }`}
            >
              <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-5 px-6 text-center">
                <p className={`font-titulo text-sm font-bold tracking-[0.25em] ${chapter.dark ? "text-mostaza" : "text-marca"}`}>
                  {chapter.n} / 04
                </p>
                <h2 className="font-titulo text-3xl font-extrabold sm:text-4xl">{chapter.title}</h2>
                <p className={`max-w-sm text-base ${chapter.dark ? "text-crema/85" : "text-tinta-suave"}`}>{chapter.text}</p>

                <div className="relative mt-3">
                  <Changuito state={chapter.cartState} className="h-auto w-44 sm:w-56" />
                  <ChapterDecoration index={i} active={isActive} />
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ChapterDecoration({ index, active }: { index: number; active: boolean }) {
  const chip = "pointer-events-none absolute grid size-10 place-items-center rounded-full bg-papel shadow-sm transition-all duration-500";
  const shown = active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3";

  if (index === 0) {
    return (
      <>
        <span aria-hidden="true" className={`${chip} ${shown} -top-7 left-0 [transition-delay:80ms]`}><BasketIcon size={17} /></span>
        <span aria-hidden="true" className={`${chip} ${shown} -top-3 right-0 size-9 [transition-delay:200ms]`}><BasketIcon size={15} /></span>
        <span aria-hidden="true" className={`${chip} ${shown} top-12 -left-9 size-8 [transition-delay:320ms]`}><BasketIcon size={14} /></span>
      </>
    );
  }

  if (index === 1) {
    return (
      <>
        <span aria-hidden="true" className={`${chip} ${shown} -top-6 -left-10 bg-marca text-xs font-extrabold text-crema [transition-delay:100ms]`}>$</span>
        <span aria-hidden="true" className={`${chip} ${shown} top-0 -right-12 size-9 text-xs font-bold text-tinta [transition-delay:220ms]`}>$</span>
        <span aria-hidden="true" className={`${chip} ${shown} -bottom-3 left-8 size-9 text-xs font-bold text-tinta [transition-delay:340ms]`}>$</span>
      </>
    );
  }

  if (index === 2) {
    return (
      <div aria-hidden="true" className={`absolute -bottom-6 left-1/2 h-0.5 w-40 -translate-x-1/2 bg-linea-fuerte transition-opacity duration-500 ${active ? "opacity-100" : "opacity-0"}`}>
        <span className={`absolute -top-3.5 grid size-7 place-items-center rounded-full bg-mostaza text-sobre-acento shadow-sm transition-all duration-700 ${active ? "left-[82%] opacity-100" : "left-0 opacity-0"}`}>
          <MapPinIcon size={14} />
        </span>
        <span className={`absolute -top-9 right-0 flex items-center gap-1 text-xs font-semibold text-tinta-suave transition-opacity duration-500 ${active ? "opacity-100" : "opacity-0"}`}>
          <ClockIcon size={13} /> 9–21 h
        </span>
      </div>
    );
  }

  return (
    <span aria-hidden="true" className={`${chip} ${shown} -top-8 left-1/2 size-16 -translate-x-1/2 bg-mostaza text-sobre-acento [transition-delay:150ms]`}>
      <WalletIcon size={24} />
    </span>
  );
}
