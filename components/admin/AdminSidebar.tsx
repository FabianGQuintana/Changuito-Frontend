"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export const adminLinks = [
  { href: "/admin", label: "Dashboard general", exact: true },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/categorias", label: "Categorías" },
  { href: "/admin/supermercados", label: "Supermercados" },
  { href: "/admin/precios", label: "Precios" },
  { href: "/admin/reportes", label: "Reportes", badge: true },
  { href: "/admin/usuarios", label: "Usuarios" },
];

/** Logo del panel: carrito + "Changuito" + etiqueta ADMIN. */
function AdminBrand() {
  return (
    <>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-mostaza">
        <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h3l2.7 12.3a1 1 0 0 0 1 .7h9.6a1 1 0 0 0 1-.8L21 7H6" />
      </svg>
      <span className="font-titulo text-[19px] font-extrabold text-white">Changuito</span>
      <span className="rounded-[5px] bg-mostaza px-1.5 py-0.5 text-[10px] font-bold text-sobre-acento">ADMIN</span>
    </>
  );
}

/** Mobile: barra superior simple con el logo; las secciones van en la barra inferior (AdminMobileBar). */
export function AdminMobileHeader() {
  return (
    <header className="vidrio-tinta sticky top-0 z-30 flex items-center gap-2 rounded-none border-x-0 border-t-0 px-4 py-3 md:hidden">
      <Link href="/admin" className="flex items-center gap-2"><AdminBrand /></Link>
    </header>
  );
}

/** Desktop: barra lateral con todas las secciones del panel. */
export function AdminSidebar({ pendingReports }: { pendingReports: number }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Administración"
      className="vidrio-tinta hidden flex-col gap-1 rounded-none border-y-0 border-l-0 px-3.5 py-5 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:overflow-y-auto">
      <div className="flex items-center gap-2 px-2 pb-4">
        <AdminBrand />
      </div>

      <ul className="flex flex-wrap gap-1 md:flex-col">
        {adminLinks.map((link) => {
          const active = link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <li key={link.href} className="shrink-0">
              <Link href={link.href} aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center justify-between gap-3 rounded-[10px] px-3 text-sm transition-colors ${
                  active ? "bg-verde font-bold text-white" : "font-medium text-sobre-tinta hover-sobre-marca"
                }`}>
                {link.label}
                {link.badge && pendingReports > 0 && (
                  <span className="rounded-full bg-naranja px-2 py-px text-kicker font-bold text-sobre-aviso">
                    {pendingReports}
                    <span className="sr-only"> pendientes</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <Link href="/listas" className="mt-3 flex items-center gap-1.5 rounded-[10px] px-3 py-2.5 text-meta text-mostaza hover-sobre-marca">
        <ArrowLeftIcon size={15} /> Volver a la app
      </Link>
    </nav>
  );
}
