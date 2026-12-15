import { PageTransition, RevealSuspense } from "@/components/ui/PageTransition";

import type { Metadata } from "next";
import { searchProducts } from "@/lib/catalogo.server";
import { getRetails } from "@/lib/comercios.server";

export const metadata: Metadata = {
  title: "Comparar precios · Changuito",
  description: "Armá tu lista y compará precios entre supermercados de Corrientes",
};

import ComparatorSection from "./ComparatorSection";

export default function CompararPublicoPage() {
  return (
    <PageTransition>
    <main className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-6 pb-12 pt-8">
      <RevealSuspense fallback={<ComparatorSkeleton />}>
        <ComparatorData />
      </RevealSuspense>
    </main>
    </PageTransition>
  );
}

// Los datos se piden adentro del Suspense: si se esperaban en la página, el esqueleto nunca se
// mostraba y Next marcaba la ruta como "uncached data outside of <Suspense>".
async function ComparatorData() {
  const [catalog, retails] = await Promise.all([
    searchProducts({ limit: 40, offset: 0 }),
    getRetails(),
  ]);

  const categories: unknown[] = []; // categorías se obtienen del GuestComparatorView internamente

  return (
    <ComparatorSection
      initialProducts={catalog.items}
      totalProducts={catalog.total}
      categories={categories}
      retails={retails}
    />
  );
}

function ComparatorSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando comparador" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="esqueleto h-4 w-44 rounded" />
        <span className="esqueleto h-9 w-80 rounded" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <span className="esqueleto h-52 rounded-2xl" />
          <span className="esqueleto h-72 rounded-2xl" />
        </div>
        <span className="esqueleto h-[520px] rounded-2xl" />
      </div>
    </div>
  );
}
