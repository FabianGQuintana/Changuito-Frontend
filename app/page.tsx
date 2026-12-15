import { PageTransition, RevealSuspense } from "@/components/ui/PageTransition";
import { type CSSProperties } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Changuito } from "@/components/auth/Changuito";
import { CountUp } from "@/components/ui/CountUp";
import { Marquee } from "@/components/landing/Marquee";
import { ScrollyChapters } from "@/components/landing/ScrollyChapters";
import {
  ArrowRightIcon,
  BasketIcon,
  MapPinIcon,
  SparklesIcon,
  StoreIcon,
  TrendDownIcon,
} from "@/components/ui/Icons";
import { getCategories, getProductsCount } from "@/lib/catalogo.server";
import { getRetails } from "@/lib/comercios.server";
import { getOptionalUser } from "@/lib/user";

export const metadata: Metadata = {
  title: "Changuito · Compará precios de supermercados en Corrientes",
  description:
    "Armá tu lista de compras, compará precios entre supermercados de Corrientes y encontrá el comercio más cercano.",
};

export default function HomePage() {
  return (
    <PageTransition>
    <main className="flex w-full flex-col pb-14">
      {/* Hero */}
      <section className="relative overflow-hidden bg-papel-suave px-6 py-14 sm:px-10 sm:py-20">
        <div aria-hidden="true" className="hero-brillo pointer-events-none absolute" />
        <div className="relative mx-auto grid w-full max-w-[1160px] grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="flex flex-col items-start gap-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tinte-marca px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-marca">
              <SparklesIcon size={14} /> Corrientes · Comparador de precios
            </span>
            <h1 className="font-titulo text-4xl font-extrabold leading-[1.1] sm:text-6xl">
              Armá tu lista.<br />Compará. Ahorrá.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-tinta-suave sm:text-lg">
              Descubrí en qué supermercado de Corrientes te sale más barata tu compra completa
              antes de salir de casa.
            </p>

            <RevealSuspense fallback={<HeroActionsSkeleton />}>
              <HeroActions />
            </RevealSuspense>
          </div>

          <div className="hero-cart-enter mx-auto flex flex-col items-center">
            <Changuito state="idle" className="h-auto w-72 sm:w-[22rem]" />
          </div>
        </div>
      </section>

      {/* El viaje del changuito: scrollytelling de 4 capítulos */}
      <ScrollyChapters />

      {/* Banda en movimiento */}
      <Marquee />

      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-8 px-6 pt-10">
      {/* Estadísticas en vivo desde el backend */}
      <RevealSuspense fallback={<StatsSkeleton />}>
        <LiveStats />
      </RevealSuspense>

      {/* Funcionalidades principales */}
      <section aria-labelledby="funciones-titulo" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-alerta">Todo en un solo lugar</p>
          <h2 id="funciones-titulo" className="font-titulo text-2xl font-extrabold sm:text-[28px]">
            ¿Qué podés hacer con Changuito?
          </h2>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Listas de compras",
              description:
                "Armá una lista rápida sin registrarte o guardá tus listas en tu cuenta con presupuesto de referencia y categorías propias.",
              href: "/listas",
              cta: "Ir a mis listas",
              icon: <BasketIcon size={22} />,
            },
            {
              title: "Comparación de precios",
              description:
                "Calculamos el total de tu lista en cada comercio sin pedirte cuenta, cuánto ahorrás frente al más caro y qué productos faltan.",
              href: "/comparar",
              cta: "Armar lista y comparar",
              icon: <TrendDownIcon size={22} />,
            },
            {
              title: "Mapa de supermercados",
              description:
                "Explorá los comercios de Corrientes sin necesidad de iniciar sesión, filtrá por cadena y mirá cuáles están abiertos.",
              href: "/mapa",
              cta: "Abrir el mapa",
              icon: <MapPinIcon size={22} />,
            },
          ].map((card, i) => (
            <li key={card.title} className="list-card" style={{ "--i": i } as CSSProperties}>
              <article className="tarjeta flex h-full flex-col gap-4 p-6">
                <span className="list-card-icon icono-tarjeta">
                  {card.icon}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-titulo text-lg font-extrabold">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-tinta-suave">{card.description}</p>
                </div>
                <Link
                  href={card.href}
                  className="mt-auto inline-flex w-fit items-center gap-1.5 text-sm font-bold text-marca hover:text-marca-fuerte hover:underline"
                >
                  {card.cta} <ArrowRightIcon size={15} />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* Cómo funciona */}
      <section
        aria-labelledby="pasos-titulo"
        className="appear tarjeta p-6 sm:p-8 [animation-delay:180ms]"
      >
        <h2 id="pasos-titulo" className="font-titulo text-xl font-extrabold">
          Cómo funciona en 3 pasos
        </h2>
        <ol className="mt-5 grid gap-5 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Armá tu changuito",
              text: "Creá una lista con tus productos habituales y fijá cuánto esperás gastar.",
            },
            {
              step: "2",
              title: "Compará totales",
              text: "Consultamos los últimos precios publicados (SEPA y carga manual) en cada comercio.",
            },
            {
              step: "3",
              title: "Elegí dónde comprar",
              text: "Revisá el ahorro estimado, la ubicación en el mapa y los horarios de atención.",
            },
          ].map((item) => (
            <li key={item.step} className="flex items-start gap-3.5">
              <span className="chip-acento grid size-9 shrink-0 place-items-center rounded-xl font-titulo text-sm font-extrabold">
                {item.step}
              </span>
              <div>
                <p className="font-titulo text-sm font-extrabold">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-tinta-suave">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Cierre: el changuito "aterriza" en la tarjeta con el CTA final */}
      <section className="appear relative overflow-hidden rounded-hero bg-verde-700 px-6 py-12 text-center text-crema sm:px-10 sm:py-16">
        <div aria-hidden="true" className="cart-land mx-auto flex w-fit justify-center">
          <Changuito state="happy" className="h-auto w-40 sm:w-52" />
        </div>
        <h2 className="font-titulo mt-3 text-2xl font-extrabold sm:text-3xl">¿Lista la próxima compra?</h2>
        <p className="mx-auto mt-2 max-w-md text-crema/85">
          Armá tu changuito, compará precios entre los supermercados de Corrientes y elegí dónde te conviene hoy.
        </p>
        <div className="mt-6 flex justify-center">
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
    <div className="mt-2 flex flex-wrap items-center gap-4">
      <Link href={primary.href} className="btn btn-acento btn-cta btn-lg">
        {primary.label} <span className="btn-cta-icono" aria-hidden="true"><ArrowRightIcon size={16} /></span>
      </Link>
      <Link
        href="/mapa"
        className="inline-flex items-center gap-1.5 px-1 text-sm font-semibold text-marca hover-texto"
      >
        <MapPinIcon size={16} /> Ver el mapa
      </Link>
    </div>
  );
}

function HeroActionsSkeleton() {
  return (
    <div className="mt-2 flex flex-wrap gap-3">
      <span className="esqueleto h-12 w-52 rounded-xl" />
      <span className="esqueleto h-12 w-28 rounded-xl" />
    </div>
  );
}

async function LiveStats() {
  let retailsCount = 0;
  let productsCount = 0;
  let categoriesCount = 0;

  try {
    const [retails, productsTotal, categories] = await Promise.all([
      getRetails(),
      getProductsCount(),
      getCategories(),
    ]);
    retailsCount = retails.length;
    productsCount = productsTotal;
    categoriesCount = categories.length;
  } catch {
    // Si el backend no responde todavía, no rompemos el Home
  }

  const stats = [
    { label: "Comercios activos", value: retailsCount, icon: <StoreIcon size={18} /> },
    { label: "Productos en catálogo", value: productsCount, icon: <BasketIcon size={18} /> },
    { label: "Categorías", value: categoriesCount, icon: <SparklesIcon size={18} /> },
  ];

  return (
    <section aria-label="Datos disponibles en Changuito" className="appear grid gap-3 sm:grid-cols-3 [animation-delay:80ms]">
      {stats.map((stat) => (
        <div key={stat.label} className="tarjeta flex items-center gap-3.5 px-5 py-5">
          <span className="icono-tarjeta max-sm:hidden">
            {stat.icon}
          </span>
          <div>
            <p className="font-titulo text-3xl font-extrabold leading-none tabular-nums text-marca">
              <CountUp value={stat.value} />
            </p>
            <p className="mt-1.5 text-xs font-medium text-tinta-suave">{stat.label}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function StatsSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-3 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} className="esqueleto h-20 rounded-2xl" />
      ))}
    </div>
  );
}
