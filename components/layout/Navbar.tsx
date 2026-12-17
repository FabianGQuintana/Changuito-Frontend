"use client";

import Link from "next/link";
import { Suspense, useId, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AccountMenuItems, initialsOf, useMenuState } from "@/components/layout/AccountMenu";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useUser } from "@/components/providers/UserProvider";
import { openSearch } from "@/components/busqueda/openSearch";
import { ChevronDownIcon, SearchIcon } from "@/components/ui/Icons";
import { LogoMark } from "@/components/brand/Logo";
import { marcarIrArriba, useIrArribaAlNavegar } from "@/lib/scroll-arriba";

export const privateLinks = [
  { href: "/", label: "Inicio" },
  { href: "/comparar", label: "Comparar" },
  { href: "/listas", label: "Mis listas" },
  { href: "/mapa", label: "Mapa" },
  { href: "/app", label: "App" },
];

export const publicLinks = [
  { href: "/", label: "Inicio" },
  { href: "/comparar", label: "Comparar" },
  { href: "/mapa", label: "Mapa" },
  { href: "/app", label: "App" },
];

/** Cabecera mínima para las páginas de autenticación: solo el logo linkado al home y el toggle de tema. */
function AuthHeader() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6">
      <div className="nav-pill vidrio-denso mx-auto flex w-full max-w-[1120px] items-center justify-between rounded-full px-4 text-tinta sm:px-5">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark size={24} animated />
          <span className="font-titulo text-lg font-extrabold">Changuito</span>
        </Link>
        <ThemeToggle className="hover-tinte" />
      </div>
    </header>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  useIrArribaAlNavegar(pathname);

  // El panel de administración tiene su propia barra lateral.
  if (pathname.startsWith("/admin")) return null;

  // En login y registro mostramos solo el logo + toggle de tema (sin navegación).
  if (pathname === "/login" || pathname === "/register") return <AuthHeader />;

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-3 z-40 px-3 sm:px-6">
      <div className="nav-pill vidrio-denso mx-auto grid w-full max-w-[1120px] grid-cols-[auto_1fr_auto] items-center gap-2 rounded-full px-4 text-tinta sm:px-5">
        <Link href="/" onNavigate={marcarIrArriba} className="flex items-center gap-2">
          <LogoMark size={24} animated />
          <span className="font-titulo text-lg font-extrabold">Changuito</span>
        </Link>

        <Suspense fallback={null}>
          <CenterNav pathname={pathname} />
        </Suspense>

        <Suspense fallback={<div className="h-9 justify-self-end" />}>
          <NavActions pathname={pathname} />
        </Suspense>
      </div>
    </header>
  );
}

/** Links centrados con un indicador que se desliza bajo el activo (sin fondos de hover). */
function CenterNav({ pathname }: { pathname: string }) {
  const user = useUser();
  const links = user ? privateLinks : publicLinks;
  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
      setIndicator(active ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();
    // Por si el texto todavía no terminó de acomodarse (fuente cargando, resize).
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [pathname, links.length]);

  return (
    <nav ref={navRef} aria-label="Principal" className="relative hidden justify-self-center md:flex md:items-center md:gap-1">
      {indicator && (
        <span aria-hidden="true"
          className="absolute bottom-1.5 h-[2px] rounded-full bg-marca transition-[left,width] duration-200 ease-out"
          style={{ left: indicator.left, width: indicator.width }} />
      )}
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link key={link.href} href={link.href} onNavigate={marcarIrArriba} aria-current={active ? "page" : undefined}
            className={`relative flex h-9 items-center rounded-full px-3 text-sm transition-colors ${
              active ? "font-bold text-marca" : "font-medium text-tinta-suave hover-texto"
            }`}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function NavActions({ pathname }: { pathname: string }) {
  const user = useUser();

  return (
    <div className="flex items-center gap-1.5 justify-self-end">
      <button type="button" onClick={openSearch} aria-label="Buscar productos y comercios" aria-keyshortcuts="Control+K Meta+K"
        title="Buscar (Ctrl+K)" className="hover-tinte grid size-10 cursor-pointer place-items-center rounded-full">
        <SearchIcon size={19} />
      </button>
      <ThemeToggle className="hover-tinte" />

      {user ? (
        <UserMenu pathname={pathname} />
      ) : (
        <div className="ml-1 hidden items-center gap-1.5 md:flex">
          <Link href="/login" className="btn btn-fantasma btn-sm">Ingresar</Link>
          <Link href="/register" className="btn btn-primario btn-sm">Crear cuenta</Link>
        </div>
      )}
    </div>
  );
}

function UserMenu({ pathname }: { pathname: string }) {
  const user = useUser();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const { open, toggle } = useMenuState(pathname, containerRef);

  if (!user) return null;

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={menuId}
        title={`${user.name} ${user.lastName}`}
        onClick={toggle}
        className="hover-tinte flex h-10 items-center gap-1 rounded-full pl-1 pr-2">
        <span aria-hidden="true"
          className="grid size-8 place-items-center rounded-full bg-mostaza text-xs font-extrabold text-sobre-acento">
          {initialsOf(user)}
        </span>
        <ChevronDownIcon size={16} strokeWidth={2.5} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div id={menuId} role="menu" aria-label="Cuenta"
          className="vidrio-denso absolute right-0 top-full z-50 mt-2 w-60 rounded-control p-1.5">
          <AccountMenuItems user={user} pathname={pathname} />
        </div>
      )}
    </div>
  );
}
