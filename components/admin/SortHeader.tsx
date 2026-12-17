"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDownIcon } from "@/components/ui/Icons";

/** Encabezado que ordena por su columna (en la URL): ascendente → descendente → orden original. */
export function SortHeader({ column, label }: { column: string; label: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = params.get("sort") === column;
  const desc = active && params.get("dir") === "desc";

  const query = new URLSearchParams(params.toString());
  query.delete("page");
  query.delete("dir");
  if (desc) query.delete("sort");
  else query.set("sort", column);
  if (active && !desc) query.set("dir", "desc");
  const qs = query.toString();

  return (
    <th scope="col" aria-sort={active ? (desc ? "descending" : "ascending") : undefined} className="px-2 pb-2.5 font-semibold">
      <Link href={qs ? `${pathname}?${qs}` : pathname} scroll={false} replace
        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-chip outline-foco hover:text-marca focus-visible:outline-2 ${active ? "text-marca" : ""}`}>
        {label}
        <ChevronDownIcon size={13} className={active ? (desc ? "" : "rotate-180") : "opacity-35"} />
      </Link>
    </th>
  );
}
