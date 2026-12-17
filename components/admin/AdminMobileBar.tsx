"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { AccountMenuItems } from "@/components/layout/AccountMenu";
import { BottomBar, BottomBarSpacer, SheetTab, TabLink } from "@/components/layout/MobileTabBar";
import { useUser } from "@/components/providers/UserProvider";
import {
  ArrowLeftIcon,
  BoxIcon,
  DashboardIcon,
  FlagIcon,
  FolderIcon,
  MoreIcon,
  StoreIcon,
  TagIcon,
  UsersIcon,
} from "@/components/ui/Icons";

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

// Lo más usado va en la barra; el resto, en "Más"
const MAIN_TABS = [
  { href: "/admin", label: "Panel", icon: <DashboardIcon size={22} /> },
  { href: "/admin/productos", label: "Productos", icon: <BoxIcon size={22} /> },
  { href: "/admin/precios", label: "Precios", icon: <TagIcon size={22} /> },
  { href: "/admin/reportes", label: "Reportes", icon: <FlagIcon size={22} />, badge: true },
];

const MORE_LINKS = [
  { href: "/admin/categorias", label: "Categorías", icon: <FolderIcon /> },
  { href: "/admin/supermercados", label: "Supermercados", icon: <StoreIcon size={18} /> },
  { href: "/admin/usuarios", label: "Usuarios", icon: <UsersIcon /> },
];

/**
 * Navegación del panel admin en mobile: la misma barra inferior que la app (MobileTabBar)
 * con Panel, Productos, Precios, Reportes (con pendientes) y Más (resto de secciones y cuenta).
 */
export function AdminMobileBar({ pendingReports }: { pendingReports: number }) {
  const pathname = usePathname();
  return (
    <Suspense fallback={<BottomBarSpacer />}>
      <Bar pathname={pathname} pendingReports={pendingReports} />
    </Suspense>
  );
}

function Bar({ pathname, pendingReports }: { pathname: string; pendingReports: number }) {
  const user = useUser();
  const itemClass = (active: boolean) =>
    `flex h-11 w-full items-center gap-2.5 rounded-control px-3 text-left text-sm transition-colors ${
      active ? "bg-marca/10 font-bold text-marca" : "font-medium text-tinta hover:bg-hundido"}`;

  return (
    <BottomBar label="Administración">
      {MAIN_TABS.map((tab) => (
        <TabLink key={tab.href} href={tab.href} label={tab.label} icon={tab.icon} active={isActive(pathname, tab.href)}
          badge={tab.badge ? pendingReports : undefined} badgeLabel="reportes pendientes" />
      ))}
      <SheetTab pathname={pathname} label="Más" menuLabel="Más opciones del panel"
        active={MORE_LINKS.some((l) => isActive(pathname, l.href))}
        icon={() => <MoreIcon size={22} />}>
        <p className="px-3 pb-1 pt-2 text-kicker font-semibold uppercase tracking-wide text-tinta-suave">Secciones</p>
        {MORE_LINKS.map((l) => {
          const active = isActive(pathname, l.href);
          return (
            <Link key={l.href} href={l.href} role="menuitem" aria-current={active ? "page" : undefined} className={itemClass(active)}>
              {l.icon}
              {l.label}
            </Link>
          );
        })}
        <Link href="/listas" role="menuitem" className={`${itemClass(false)} text-alerta`}>
          <ArrowLeftIcon size={18} />
          Volver a la app
        </Link>
        {user && (
          <div className="mt-1.5 border-t border-linea-fuerte pt-1.5">
            <AccountMenuItems user={user} pathname={pathname} showAdminLink={false} />
          </div>
        )}
      </SheetTab>
    </BottomBar>
  );
}

