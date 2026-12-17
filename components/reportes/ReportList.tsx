"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Disclosure } from "@/components/ui/Disclosure";
import { EmptyState } from "@/components/ui/EmptyState";
import { Segmented } from "@/components/ui/Segmented";
import { formatDateTime, formatPrice } from "@/lib/format";
import { REPORT_STATUS_LABEL, type ReportStatus, type UserReport } from "@/lib/reportes";

const badgeClass: Record<ReportStatus, string> = {
  Pending: "chip-acento",
  Aprove: "chip-marca",
  Rejected: "chip-alerta",
};

type Filter = "todos" | "pendientes" | "resueltos";
const matches = (report: UserReport, filter: Filter) =>
  filter === "todos" || (report.status === "Pending") === (filter === "pendientes");

/** Reportes como notificaciones: estado a la vista y el detalle al abrirlas. */
export function ReportList({ reports }: { reports: UserReport[] }) {
  const [filter, setFilter] = useState<Filter>("todos");

  if (reports.length === 0) {
    return (
      <section className="tarjeta mt-8">
        <EmptyState title="Todavía no reportaste ningún precio"
          description="Si ves un precio desactualizado en el comparador, tocá la bandera junto al precio para avisarnos."
          action={<Link href="/comparar" className="btn btn-secundario btn-sm">Ir al comparador</Link>} />
      </section>
    );
  }

  const count = (f: Filter) => reports.filter((r) => matches(r, f)).length;
  const visible = reports.filter((r) => matches(r, filter));

  return (
    <div className="mt-8 flex flex-col gap-4">
      <div>
        <Segmented<Filter> label="Filtrar reportes" value={filter} onValueChange={setFilter} options={[
          { value: "todos", label: `Todos ${count("todos")}` },
          { value: "pendientes", label: `Pendientes ${count("pendientes")}` },
          { value: "resueltos", label: `Resueltos ${count("resueltos")}` },
        ]} />
      </div>

      {visible.length === 0 ? (
        <p className="tarjeta p-6 text-center text-sm text-tinta-suave">
          {filter === "pendientes" ? "No tenés reportes pendientes." : "Todavía no hay reportes resueltos."}
        </p>
      ) : (
        // La key repite la entrada al cambiar de filtro.
        <ul key={filter} className="flex flex-col gap-3">
          {visible.map((report, i) => (
            <li key={report.id} className="list-card" style={{ "--i": i } as CSSProperties}>
              <ReportItem report={report} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ReportItem({ report }: { report: UserReport }) {
  return (
    <Disclosure summary={
      <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="min-w-0 flex-1 basis-48">
          <span className="block truncate font-titulo font-extrabold">{report.productName}</span>
          <span className="block truncate text-meta text-tinta-suave">{report.retailName}</span>
          <span className="block text-meta text-tinta-suave tabular-nums">
            Sugeriste <span className="font-semibold text-marca">{formatPrice(report.newValue)}</span>
          </span>
        </span>
        <span className={`chip ${badgeClass[report.status]}`}>{REPORT_STATUS_LABEL[report.status]}</span>
      </span>
    }>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-kicker uppercase tracking-wide text-tinta-suave">Precio actual</dt>
          <dd className="font-semibold tabular-nums">
            {report.currentValue === null ? "Sin precio" : formatPrice(report.currentValue)}
          </dd>
        </div>
        <div>
          <dt className="text-kicker uppercase tracking-wide text-tinta-suave">Enviado</dt>
          <dd className="font-medium">{formatDateTime(report.createdAt)}</dd>
        </div>
      </dl>

      {report.description && (
        <p className="mt-3 rounded-control bg-hundido px-3 py-2 text-meta text-tinta-suave">
          <span className="font-semibold">Tu comentario:</span> {report.description}
        </p>
      )}

      {report.status !== "Pending" && (
        <div className="mt-3 rounded-control border border-linea-fuerte px-3 py-2 text-meta">
          <p className="font-semibold">
            Respuesta del admin
            {report.resolvedAt ? <span className="font-normal text-tinta-suave"> · {formatDateTime(report.resolvedAt)}</span> : null}
          </p>
          <p className="mt-0.5 text-tinta-suave">{report.resolutionNote || "Sin comentario adicional."}</p>
        </div>
      )}
    </Disclosure>
  );
}
