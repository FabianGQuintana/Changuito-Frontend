"use client";

import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { useUser } from "@/components/providers/UserProvider";
import { COVERAGE } from "@/lib/comercios";

const EXPLORE = [
  { href: "/", label: "Inicio" },
  { href: "/comparar", label: "Comparar precios" },
  { href: "/mapa", label: "Mapa de comercios" },
];

const GUEST = [
  { href: "/login", label: "Ingresar" },
  { href: "/register", label: "Crear cuenta" },
];

const MEMBER = [
  { href: "/listas", label: "Mis listas" },
  { href: "/mis-reportes", label: "Mis reportes" },
  { href: "/mi-cuenta", label: "Mi cuenta" },
];

export default function Footer() {
  const user = useUser();
  const columns = [
    { title: "Explorar", links: EXPLORE },
    { title: "Tu cuenta", links: user ? MEMBER : GUEST },
  ];

  return (
    <footer className="mt-auto border-t border-linea-fuerte bg-papel">
      <div className="mx-auto w-full max-w-[1160px] px-6 pb-6 pt-12 sm:px-10 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))]">
          <div className="col-span-2 flex flex-col items-start gap-4 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 rounded-chip outline-foco focus-visible:outline-2">
              <LogoMark size={32} />
              <span className="font-titulo text-2xl font-extrabold">Changuito</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-tinta-suave">
              Armá tu lista, compará precios entre supermercados y elegí dónde te conviene comprar.
            </p>
            <span className="inline-flex items-center gap-2 rounded-full border border-linea-fuerte py-1 pl-2.5 pr-3 text-[13px] font-medium text-tinta-suave">
              <span aria-hidden="true" className="size-2 rounded-full bg-marca" />
              Precios disponibles hoy en {COVERAGE.name}
            </span>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-kicker font-bold uppercase tracking-[0.12em] text-tinta-suave">{column.title}</h2>
              <ul className="mt-3 flex flex-col">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block rounded-chip py-1.5 text-sm font-medium outline-foco transition-colors hover:text-marca focus-visible:outline-2">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-linea-fuerte pt-5 text-[13px] text-tinta-suave">
          <span>© 2026 Changuito</span>
          <span>Los precios son orientativos: confirmalos en la góndola.</span>
        </div>
      </div>
    </footer>
  );
}
