import { Suspense } from "react";
import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ApiError } from "@/lib/api";
import { ReportList } from "@/components/reportes/ReportList";
import type { UserReport } from "@/lib/reportes";
import { getMyReports } from "@/lib/reportes.server";
import { getCurrentUser } from "@/lib/user";

export const metadata: Metadata = { title: "Mis reportes · Changuito" };

export default function MisReportesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-titulo text-3xl font-extrabold">Mis reportes</h1>
      <p className="mt-1 text-tinta-suave">
        Los precios que reportaste y la respuesta del equipo de Changuito.
      </p>

      <Suspense fallback={<ReportsSkeleton />}>
        <ReportsDetails />
      </Suspense>
    </main>
  );
}

async function ReportsDetails() {
  let reports: UserReport[];
  try {
    const user = await getCurrentUser();
    reports = await getMyReports(user.id);
  } catch (error) {
    unstable_rethrow(error); // deja pasar el redirect a /login o /salir
    const message = error instanceof ApiError ? error.message : "Ocurrió un error inesperado.";
    return (
      <section className="tarjeta mt-8 p-6">
        <p role="alert" className="font-semibold text-alerta">No pudimos cargar tus reportes.</p>
        <p className="mt-1 text-sm text-tinta-suave">{message}</p>
      </section>
    );
  }

  return <ReportList reports={reports} />;
}

function ReportsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando tus reportes" className="mt-8 flex flex-col gap-4">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="tarjeta p-5">
          <span className="esqueleto block h-5 w-56 rounded" />
          <span className="esqueleto mt-2 block h-4 w-36 rounded" />
          <span className="esqueleto mt-4 block h-12 rounded-control" />
        </div>
      ))}
    </div>
  );
}
