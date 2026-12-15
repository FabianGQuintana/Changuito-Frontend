/** Esqueleto mientras carga una sección (mantiene el título y reserva el lugar de la tabla). */
export function SectionSkeleton({ title }: { title: string }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-[.05em] text-tinta-suave">Panel de administración</span>
        <h1 className="font-titulo text-[28px] font-extrabold leading-tight">{title}</h1>
      </div>
      <div role="status" aria-label="Cargando" className="flex flex-col gap-3 rounded-2xl border border-linea-fuerte bg-papel p-5">
        <span className="esqueleto h-11 w-72 max-w-full rounded-[10px]" />
        {Array.from({ length: 6 }, (_, i) => <span key={i} className="esqueleto h-10 rounded" />)}
      </div>
    </div>
  );
}

export function KpiSkeleton() {
  return (
    <div aria-busy="true" role="status" aria-label="Cargando" className="flex flex-col gap-5">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        {Array.from({ length: 4 }, (_, i) => <span key={i} className="esqueleto h-[104px] rounded-[14px] border border-linea-fuerte" />)}
      </div>
      <span className="esqueleto h-72 rounded-2xl border border-linea-fuerte" />
    </div>
  );
}
