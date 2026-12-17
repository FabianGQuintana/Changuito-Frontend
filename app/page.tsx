import { PageTransition, RevealSuspense } from "@/components/ui/PageTransition";
import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Changuito } from "@/components/auth/Changuito";
import { CountUp } from "@/components/ui/CountUp";
import { FeatureBento } from "@/components/landing/FeatureBento";
import { Marquee } from "@/components/landing/Marquee";
import { StoryScroll } from "@/components/landing/StoryScroll";
import {
  ArrowRightIcon,
  BasketIcon,
  CheckIcon,
  MapPinIcon,
  TrendDownIcon,
} from "@/components/ui/Icons";
import { getCategories, getProductsCount } from "@/lib/catalogo.server";
import { COVERAGE } from "@/lib/comercios";
import { getRetails } from "@/lib/comercios.server";
import { getOptionalUser } from "@/lib/user";

export const metadata: Metadata = {
  title: "Changuito · Compará precios de supermercados",
  description:
    "Armá tu lista de compras, compará precios entre supermercados y encontrá el comercio más cercano.",
};

// Etiquetas que flotan alrededor del changuito del hero: dicen qué hace la app, sin números inventados
// Cada una con su camino de deriva (--dx/--dy en px, --giro), su duración y su desfase, para que
// no se muevan al unísono.
const HERO_CHIPS = [
  { label: "Del más barato al más caro", icon: TrendDownIcon, className: "right-0 top-0",
    motion: { "--dx": "10px", "--dy": "12px", "--giro": "-2deg", "--dur": "7s", "--desfase": "0s", "--entrada": ".8s" } },
  { label: "Abiertos y cerca tuyo", icon: MapPinIcon, className: "-right-6 bottom-[14%]",
    motion: { "--dx": "-12px", "--dy": "10px", "--giro": "2deg", "--dur": "8.5s", "--desfase": "-3s", "--entrada": ".95s" } },
  { label: "Tu lista, sin cuenta", icon: BasketIcon, className: "-left-10 bottom-[2%]",
    motion: { "--dx": "14px", "--dy": "9px", "--giro": "1.5deg", "--dur": "6.5s", "--desfase": "-5s", "--entrada": "1.1s" } },
];

export default function HomePage() {
  return (
    <PageTransition>
    <main className="flex w-full flex-col pb-14">
      {/* Hero */}
      {/* Desde lg llena la primera pantalla (menos la navbar, 3.5rem) con el contenido al medio.
          Los tamaños crecen con el ancho y el alto (vw y svh) para que entren también en un proyector. */}
      <section className="relative overflow-hidden px-6 pb-16 pt-12 sm:px-10 sm:pb-24 sm:pt-16 lg:flex lg:min-h-[calc(100svh-3.5rem)] lg:flex-col lg:justify-center lg:py-10">
        <div aria-hidden="true" className="hero-brillo pointer-events-none absolute" />
        <div className="relative mx-auto grid w-full max-w-[1160px] grid-cols-1 items-center gap-10 lg:max-w-[1440px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="flex flex-col items-start gap-5 lg:gap-[clamp(1.25rem,2.6svh,2rem)]">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-linea bg-papel py-1 pl-1 pr-3 text-[13px] font-medium text-tinta-suave lg:text-base">
              <span className="rounded-full bg-tinte-marca px-2 py-0.5 whitespace-nowrap text-xs font-bold text-marca lg:px-2.5 lg:text-sm">Hoy en {COVERAGE.name}</span>
              <span>Comparador de precios<span className="max-sm:hidden"> de supermercados</span></span>
            </span>
            <h1 className="font-titulo text-[44px] font-extrabold leading-[1.02] sm:text-7xl lg:text-[clamp(4rem,min(7.2vw,12.5svh),8rem)] lg:leading-[0.98]" style={{ letterSpacing: "-0.03em" }}>
              Armá tu lista.<br />Compará. <br className="hidden lg:block" /><span className="text-marca">Ahorrá.</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-tinta-suave sm:text-lg lg:max-w-xl lg:text-[clamp(1.125rem,1.5vw,1.5rem)]">
              Descubrí en qué supermercado te sale más barata tu compra completa,
              antes de salir de casa.
            </p>

            <RevealSuspense fallback={<HeroActionsSkeleton />}>
              <HeroActions />
            </RevealSuspense>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-tinta-suave lg:gap-x-7 lg:text-base">
              {["Gratis", "Sin registrarte", "Mapa con horarios"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span className="grid size-4 place-items-center rounded-full bg-tinte-marca text-marca"><CheckIcon size={11} strokeWidth={3} /></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[26rem] lg:w-fit lg:max-w-none">
            <div className="hero-cart-enter flex justify-center px-6 py-10">
              <Changuito state="idle" className="h-auto w-64 sm:w-[20rem] lg:w-[clamp(20rem,min(30vw,52svh),34rem)]" />
            </div>
            {HERO_CHIPS.map(({ label, icon: Icon, className, motion }) => (
              <span
                key={label}
                style={motion as CSSProperties}
                aria-hidden="true"
                className={`hero-chip absolute hidden items-center gap-2 rounded-full border border-linea bg-papel py-1.5 pl-1.5 pr-3 text-[13px] font-semibold shadow-[0_8px_24px_-12px_rgb(36_49_41/.25)] sm:inline-flex lg:text-base ${className}`}
              >
                <span className="grid size-6 place-items-center rounded-full bg-tinte-marca text-marca"><Icon size={13} /></span>
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* El viaje del changuito: la historia que cuenta cómo funciona */}
      <StoryScroll />

      {/* Banda en movimiento */}
      <Marquee />

      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-20 px-6 pt-16 sm:gap-24 sm:pt-20">
        {/* Estadísticas en vivo desde el backend */}
        <RevealSuspense fallback={<StatsSkeleton />}>
          <LiveStats />
        </RevealSuspense>

        <FeatureBento />

        {/* Cierre: el changuito "aterriza" en la tarjeta con el CTA final */}
        <section className="relative overflow-hidden rounded-hero bg-verde-700 px-6 py-14 text-center text-crema sm:px-10 sm:py-20">
          <div aria-hidden="true" className="cart-land mx-auto flex w-fit justify-center">
            <Changuito state="happy" className="h-auto w-40 sm:w-52" />
          </div>
          <h2 className="mt-4 font-titulo text-3xl font-extrabold sm:text-5xl" style={{ letterSpacing: "-0.02em" }}>
            ¿Lista la próxima compra?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-crema/80 sm:text-lg">
            Armá tu changuito, compará entre los supermercados cerca tuyo y elegí dónde te conviene hoy.
          </p>
          <div className="mt-8 flex justify-center">
            <Link href="/comparar" className="btn btn-acento btn-cta btn-lg">
              Comparar mi compra <span className="btn-cta-icono" aria-hidden="true"><ArrowRightIcon size={16} /></span>
            </Link>
          </div>
        </section>
      </div>
    </main>
    </PageTransition>
  );
}

async function HeroActions() {
  const user = await getOptionalUser();
  const primary = user
    ? { href: "/listas", label: "Ir a mis listas" }
    : { href: "/comparar", label: "Comparar mi compra" };

  return (
    <div className="mt-1 flex flex-wrap items-center gap-3">
      <Link href={primary.href} className="btn btn-primario btn-cta btn-lg xl:h-16 xl:pl-8 xl:text-lg">
        {primary.label} <span className="btn-cta-icono" aria-hidden="true"><ArrowRightIcon size={16} /></span>
      </Link>
      <Link href="/mapa" className="btn btn-fantasma btn-lg xl:h-16 xl:px-6 xl:text-lg">
        <MapPinIcon size={17} /> Ver el mapa
      </Link>
    </div>
  );
}

function HeroActionsSkeleton() {
  return (
    <div className="mt-1 flex flex-wrap gap-3">
      <span className="esqueleto h-[52px] w-56 rounded-full" />
      <span className="esqueleto h-[52px] w-32 rounded-full" />
    </div>
  );
}

async function LiveStats() {
  let stats: { label: string; value: number }[];

  try {
    const [retails, productsTotal, categories] = await Promise.all([
      getRetails(),
      getProductsCount(),
      getCategories(),
    ]);
    stats = [
      { label: "comercios con precios", value: retails.length },
      { label: "productos en el catálogo", value: productsTotal },
      { label: "categorías para buscar", value: categories.length },
    ];
  } catch {
    // Si el backend no responde, no mostramos ceros: la sección directamente no aparece
    return null;
  }

  return (
    <section aria-labelledby="numeros-titulo" className="flex flex-col gap-6">
      <h2 id="numeros-titulo" className="font-titulo text-sm font-bold text-marca">Changuito hoy</h2>
      <dl className="grid border-y border-linea sm:grid-cols-3 sm:divide-x sm:divide-linea max-sm:divide-y max-sm:divide-linea">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1 py-7 sm:px-8 sm:first:pl-0">
            <dd className="order-1 font-titulo text-5xl font-extrabold leading-none tabular-nums sm:text-6xl" style={{ letterSpacing: "-0.03em" }}>
              <CountUp value={stat.value} />
            </dd>
            <dt className="order-2 text-sm text-tinta-suave">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

function StatsSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-3 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} className="esqueleto h-28 rounded-2xl" />
      ))}
    </div>
  );
}
