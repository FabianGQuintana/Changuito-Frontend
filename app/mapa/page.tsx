import { PageTransition, RevealSuspense } from "@/components/ui/PageTransition";

import type { Metadata } from "next";
import { MapView } from "@/components/mapa/MapView";
import { getRetailsForMap } from "@/lib/comercios.server";

export const metadata: Metadata = { title: "Mapa de comercios · Changuito" };

export default function MapaPage() {
  return (
    <PageTransition>
    <main className="mx-auto flex w-full max-w-[1160px] flex-col gap-4 px-4 pb-8 pt-6 sm:gap-5 sm:px-6 sm:pb-12 sm:pt-8">
      <div className="appear flex flex-col gap-1">
        <p className="text-sm font-semibold text-alerta">Comercios en Corrientes</p>
        <h1 className="font-titulo text-[26px] font-extrabold leading-tight sm:text-[32px]">Mapa de supermercados</h1>
        <p className="max-w-xl text-tinta-suave">Encontrá el comercio más cercano y revisá los horarios antes de salir.</p>
      </div>
      <RevealSuspense fallback={<span aria-busy="true" aria-label="Cargando el mapa" className="esqueleto h-80 sm:h-96 lg:h-[70vh] rounded-2xl" />}>
        <Map />
      </RevealSuspense>
    </main>
    </PageTransition>
  );
}

async function Map() {
  const retails = await getRetailsForMap();
  return <MapView retails={retails} />;
}
