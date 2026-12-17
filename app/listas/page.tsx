import { PageTransition, RevealSuspense } from "@/components/ui/PageTransition";

import type { Metadata } from "next";
import { ListsView } from "@/components/listas/ListsView";
import { getMyLists } from "@/lib/listas";

export const metadata: Metadata = { title: "Mis listas · Changuito" };

export default function ListasPage() {
  return (
    <PageTransition>
    <main className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-6 pb-12 pt-8">
      <RevealSuspense fallback={<ListsSkeleton />}>
        <Lists />
      </RevealSuspense>
    </main>
    </PageTransition>
  );
}

async function Lists() {
  const lists = await getMyLists();
  return <ListsView initialLists={lists} />;
}

function ListsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando tus listas" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="esqueleto h-5 w-28 rounded" />
        <span className="esqueleto h-9 w-80 rounded" />
      </div>
      <span className="esqueleto h-12 w-full max-w-[480px] rounded-control" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
        {Array.from({ length: 4 }, (_, i) => <span key={i} className="esqueleto h-[220px] rounded-2xl" />)}
      </div>
    </div>
  );
}
