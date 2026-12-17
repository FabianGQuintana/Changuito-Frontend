import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/Icons";

/** Paginación por URL (?page=2) que conserva la búsqueda y el filtro. */
export function Pagination({ page, totalPages, total, basePath, params }: {
  page: number;
  totalPages: number;
  total: number;
  basePath: string;
  params: { q?: string; f?: string; sort?: string; dir?: string };
}) {
  if (total === 0) return null;

  const href = (target: number) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.f) query.set("f", params.f);
    if (params.sort) query.set("sort", params.sort);
    if (params.dir === "desc") query.set("dir", "desc");
    if (target > 1) query.set("page", String(target));
    const qs = query.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const link = "btn btn-secundario btn-sm gap-1.5 text-marca";
  const off = "inline-flex h-9 items-center gap-1.5 rounded-control border border-linea-fuerte px-3 text-meta font-semibold text-tinta-suave/60";

  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-between gap-3 text-sm text-tinta-suave">
      <span>{total} {total === 1 ? "resultado" : "resultados"} · página {page} de {totalPages}</span>
      <div className="flex gap-2">
        {page > 1
          ? <Link href={href(page - 1)} className={link} scroll={false}><ArrowLeftIcon size={15} /> Anterior</Link>
          : <span aria-disabled="true" className={off}><ArrowLeftIcon size={15} /> Anterior</span>}
        {page < totalPages
          ? <Link href={href(page + 1)} className={link} scroll={false}>Siguiente <ArrowRightIcon size={15} /></Link>
          : <span aria-disabled="true" className={off}>Siguiente <ArrowRightIcon size={15} /></span>}
      </div>
    </nav>
  );
}
