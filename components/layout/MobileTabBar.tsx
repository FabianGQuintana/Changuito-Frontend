"use client";

import Link from "next/link";
import { Suspense, useId, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AccountMenuItems, initialsOf, useMenuState, UserIcon } from "@/components/layout/AccountMenu";
import { privateLinks, publicLinks } from "@/components/layout/Navbar";
import { useUser } from "@/components/providers/UserProvider";
import { MapPinIcon } from "@/components/ui/Icons";

const ICONS: Record<string, ReactNode> = {
  "/": <HomeIcon />,
  "/comparar": <CompareIcon />,
  "/listas": <ListIcon />,
  "/mapa": <MapPinIcon size={22} />,
};

/**
 * Navegación de mobile: barra fija abajo con íconos (Inicio, Comparar, Mis listas, Mapa y
 * Perfil o Ingresar). En desktop no se muestra: ahí está la barra de arriba (Navbar).
 */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname === "/login" || pathname === "/register" || pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* Reserva el alto de la barra para que no tape el final de la página */}
      <div aria-hidden="true" className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" />
      <Suspense fallback={null}>
        <TabBar pathname={pathname} />
      </Suspense>
    </>
  );
}

const tabClass = (active: boolean) =>
  `relative flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
    active ? "text-verde dark:text-menta" : "text-texto-suave dark:text-noche-suave hover:text-texto dark:hover:text-noche-texto"}`;

function ActiveMark({ active }: { active: boolean }) {
  return active ? <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-verde dark:bg-menta" /> : null;
}

function TabBar({ pathname }: { pathname: string }) {
  const user = useUser();
  const links = user ? privateLinks : publicLinks;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-borde dark:border-noche-borde bg-white dark:bg-superficie pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:hidden">
      <ul className="flex">
        {links.map((link) => {
          const active = isActive(link.href);
          return (
            <li key={link.href} className="flex-1">
              <Link href={link.href} aria-current={active ? "page" : undefined} className={tabClass(active)}>
                <ActiveMark active={active} />
                {ICONS[link.href]}
                {link.label}
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          {user ? (
            <ProfileTab pathname={pathname} />
          ) : (
            <Link href="/login" className={tabClass(false)}>
              <UserIcon size={22} />
              Ingresar
            </Link>
          )}
        </li>
      </ul>
    </nav>
  );
}

function ProfileTab({ pathname }: { pathname: string }) {
  const user = useUser();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const { open, toggle } = useMenuState(pathname, containerRef);
  if (!user) return null;

  const active = open || pathname === "/mi-cuenta" || pathname === "/mis-reportes";

  return (
    <div ref={containerRef}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={menuId}
        aria-label={`Menú de ${user.name}`} onClick={toggle} className={tabClass(active)}>
        <ActiveMark active={active} />
        <span aria-hidden="true"
          className={`grid size-[22px] place-items-center rounded-full text-[9px] font-extrabold ${
            active ? "bg-verde dark:bg-menta text-white dark:text-verde-oscuro" : "bg-mostaza text-verde"}`}>
          {initialsOf(user)}
        </span>
        Perfil
      </button>

      {open && (
        <>
          {/* Fondo oscuro: tocarlo cierra el menú (queda fuera de containerRef) */}
          <div aria-hidden="true" className="fixed inset-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] -z-10 bg-black/30" />
          <div id={menuId} role="menu" aria-label="Cuenta"
            className="appear fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] rounded-2xl border border-borde dark:border-noche-borde bg-white dark:bg-superficie p-1.5 shadow-xl">
            <AccountMenuItems user={user} pathname={pathname} />
          </div>
        </>
      )}
    </div>
  );
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function CompareIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 20V11M12 20V4M18 20v-6M3 20h18" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1" />
      <circle cx="4.5" cy="12" r="1" />
      <circle cx="4.5" cy="18" r="1" />
    </svg>
  );
}
