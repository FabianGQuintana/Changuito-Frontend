"use client";

import Link from "next/link";
import { useEffect, useState, type RefObject } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { SlidingNumber } from "@/components/ui/SlidingNumber";
import { plural } from "@/lib/format";

/** Total y "Comparar" a mano cuando el botón principal (`anchor`) salió de pantalla. En celular va sobre la barra de pestañas. */
export function ActionBar({ anchor, productCount, total, href, onCompare }: {
  anchor: RefObject<HTMLElement | null>;
  productCount: number;
  total: string;
  /** O navega (href) o ejecuta una acción en la misma vista (onCompare). */
  href?: string;
  onCompare?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!anchor.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, [anchor]);

  if (!visible) return null;

  return (
    <div data-action-bar
      className="vidrio-denso entrada-vidrio fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-tarjeta py-2 pr-2 pl-4 md:bottom-4">
      <p className="min-w-0 leading-tight">
        <span className="block text-kicker text-tinta-suave">{plural(productCount, "producto", "productos")}</span>
        <span className="font-titulo text-lg font-extrabold"><SlidingNumber value={total} /></span>
      </p>
      {href ? (
        <Link href={href} transitionTypes={["nav-forward"]} className="btn btn-primario shrink-0 gap-2">
          Comparar <ArrowRightIcon size={16} />
        </Link>
      ) : (
        <button type="button" onClick={onCompare} className="btn btn-primario shrink-0 gap-2">
          Comparar <ArrowRightIcon size={16} />
        </button>
      )}
    </div>
  );
}
