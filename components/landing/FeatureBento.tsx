import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { ArrowRightIcon, CheckIcon, FlagIcon, TagIcon } from "@/components/ui/Icons";

/*
 * Funciones de Changuito en una grilla "bento" (fase 6, segunda pasada): cada bloque tiene una
 * ilustración chica hecha con CSS/SVG en lugar de un ícono suelto, y los tamaños cambian según el
 * peso de la función. Todo el bloque es el link (menos el informativo de SEPA).
 */

function Tile({ href, className, children }: { href?: string; className?: string; children: ReactNode }) {
  const base = `group relative flex flex-col overflow-hidden rounded-[24px] border border-linea p-6 sm:p-7 ${className ?? ""}`;
  if (!href) return <div className={base}>{children}</div>;
  return (
    <Link href={href} className={`${base} transition-colors hover:border-marca focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco`}>
      {children}
    </Link>
  );
}

function TileText({ title, text, cta }: { title: string; text: string; cta?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-titulo text-xl font-extrabold" style={{ letterSpacing: "-0.01em" }}>{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-tinta-suave">{text}</p>
      {cta && (
        <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-marca">
          {cta} <ArrowRightIcon size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      )}
    </div>
  );
}

export function FeatureBento() {
  return (
    <section aria-labelledby="funciones-titulo" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-titulo text-sm font-bold text-marca">Todo en un solo lugar</p>
        <h2 id="funciones-titulo" className="font-titulo text-3xl font-extrabold sm:text-[40px]" style={{ letterSpacing: "-0.02em" }}>
          Hecho para la compra de todos los días.
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-6">
        {/* Comparación: el bloque grande */}
        <Tile href="/comparar" className="bg-papel md:col-span-4">
          <div className="grid h-full items-center gap-6 sm:grid-cols-[1fr_minmax(0,0.9fr)]">
            <TileText
              title="Comparación de precios"
              text="El total de tu lista en cada comercio, cuánto ahorrás frente al más caro y qué productos faltan. Sin pedirte cuenta."
              cta="Comparar mi compra"
            />
            <div aria-hidden="true" className="flex flex-col gap-2.5 rounded-2xl bg-hundido p-4">
              {[
                { w: "78%", best: true },
                { w: "86%" },
                { w: "100%" },
              ].map((bar, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <span className="size-6 shrink-0 rounded-md bg-papel" />
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-papel">
                    <span className={`block h-full rounded-full ${bar.best ? "bg-marca-relleno" : "bg-linea-vacio"}`} style={{ width: bar.w }} />
                  </span>
                  {bar.best && <span className="chip chip-marca">Más barato</span>}
                </div>
              ))}
            </div>
          </div>
        </Tile>

        {/* Mapa */}
        <Tile href="/mapa" className="bg-papel md:col-span-2">
          <div aria-hidden="true" className="relative mb-5 h-28 overflow-hidden rounded-2xl bg-hundido">
            <svg viewBox="0 0 200 112" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
              <g stroke="var(--linea-fuerte)" strokeWidth="5" transform="rotate(-8 100 56)">
                {[20, 60, 100, 140, 180].map((x) => <line key={x} x1={x} y1="-20" x2={x} y2="140" />)}
                {[30, 75].map((y) => <line key={y} x1="-20" y1={y} x2="220" y2={y} />)}
              </g>
              <circle cx="56" cy="70" r="6" fill="var(--linea-vacio)" stroke="var(--papel)" strokeWidth="2.5" />
              <circle cx="150" cy="38" r="6" fill="var(--linea-vacio)" stroke="var(--papel)" strokeWidth="2.5" />
              <circle cx="112" cy="58" r="15" fill="var(--marca)" opacity=".18" />
              <circle cx="112" cy="58" r="8" fill="var(--marca)" stroke="var(--papel)" strokeWidth="2.5" />
            </svg>
          </div>
          <TileText title="Mapa de comercios" text="Filtrá por cadena y mirá cuáles están abiertos ahora." cta="Abrir el mapa" />
        </Tile>

        {/* Listas */}
        <Tile href="/listas" className="bg-papel md:col-span-2">
          <ul aria-hidden="true" className="mb-5 flex flex-col gap-2">
            {["Leche entera 1 L", "Yerba mate 1 kg", "Pan lactal"].map((item, i) => (
              <li key={item} className="flex items-center gap-2.5 rounded-control bg-hundido px-3 py-2 text-[13px] font-medium">
                <span className={`grid size-4 place-items-center rounded-full ${i < 2 ? "bg-marca-relleno text-white" : "border-2 border-linea-vacio"}`}>
                  {i < 2 && <CheckIcon size={10} strokeWidth={3.5} />}
                </span>
                <span className={i < 2 ? "text-tinta-suave line-through" : ""}>{item}</span>
              </li>
            ))}
          </ul>
          <TileText title="Listas de compras" text="Guardalas en tu cuenta con presupuesto y categorías propias." cta="Ir a mis listas" />
        </Tile>

        {/* Sin cuenta: el bloque verde */}
        <Tile href="/comparar" className="border-transparent bg-verde-700 text-crema md:col-span-2">
          <LogoMark size={56} className="mb-auto" />
          <div className="mt-8 flex flex-col gap-2">
            <h3 className="font-titulo text-xl font-extrabold">Probalo sin registrarte</h3>
            <p className="text-sm leading-relaxed text-crema/80">Armá una lista rápida y compará en el momento. La cuenta es solo para guardar.</p>
            <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-mostaza-200">
              Empezar ahora <ArrowRightIcon size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Tile>

        {/* De dónde salen los precios: informativo, sin link */}
        <Tile className="bg-tinte-acento md:col-span-2">
          <span className="mb-5 grid size-11 place-items-center rounded-control bg-papel text-texto-chip-acento"><TagIcon size={20} /></span>
          <div className="flex flex-col gap-2">
            <h3 className="font-titulo text-xl font-extrabold">¿De dónde salen los precios?</h3>
            <p className="text-sm leading-relaxed text-tinta-suave">
              De SEPA, el sistema donde los comercios publican sus precios, más carga manual.
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-texto-chip-acento">
              <FlagIcon size={14} /> ¿No coincide en góndola? Reportalo.
            </p>
          </div>
        </Tile>
      </div>
    </section>
  );
}
