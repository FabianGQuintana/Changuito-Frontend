"use client";

import Link from "next/link";
import { useEffect, useState, type RefObject } from "react";
import { useFormStatus } from "react-dom";
import { logoutAction } from "@/app/actions/logout";
import type { useUser } from "@/components/providers/UserProvider";
import { marcarIrArriba } from "@/lib/scroll-arriba";
import { FlagIcon, LogoutIcon, ShieldIcon, UserIcon } from "@/components/ui/Icons";

type User = NonNullable<ReturnType<typeof useUser>>;

/** Iniciales del usuario para el avatar ("Benjamín Sánchez" → "BS"). */
export function initialsOf(user: User) {
  return `${user.name.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

/**
 * Estado de apertura de un menú: se cierra al tocar afuera de `containerRef`, con Escape
 * y al navegar a otra página (se guarda en qué ruta se abrió).
 */
export function useMenuState(pathname: string, containerRef: RefObject<HTMLElement | null>) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const close = () => setOpenAt(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpenAt(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenAt(null);
      containerRef.current?.querySelector<HTMLButtonElement>("button[aria-haspopup]")?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, containerRef]);

  return { open, toggle: () => setOpenAt(open ? null : pathname), close };
}

/** Contenido del menú de cuenta: datos del usuario, Mi cuenta, Mis reportes, Panel admin y Cerrar sesión. */
export function AccountMenuItems({ user, pathname, showAdminLink = true }: { user: User; pathname: string; showAdminLink?: boolean }) {
  const itemClass =
    "flex h-11 w-full items-center gap-2.5 rounded-control px-3 text-left text-sm font-medium text-tinta hover:bg-hundido";

  return (
    <>
      <div className="border-b border-linea-fuerte px-3 pb-2.5 pt-2">
        <p className="truncate text-sm font-bold text-tinta">{user.name} {user.lastName}</p>
        <p className="truncate text-xs text-tinta-suave">{user.email}</p>
      </div>
      <div className="pt-1.5">
        <Link href="/mi-cuenta" role="menuitem" onNavigate={marcarIrArriba} aria-current={pathname === "/mi-cuenta" ? "page" : undefined}
          className={itemClass}>
          <UserIcon size={18} />
          Mi cuenta
        </Link>
        <Link href="/mis-reportes" role="menuitem" onNavigate={marcarIrArriba} aria-current={pathname === "/mis-reportes" ? "page" : undefined}
          className={itemClass}>
          <FlagIcon size={18} />
          Mis reportes
        </Link>
        {showAdminLink && user.role === "Admin" && (
          <Link href="/admin" role="menuitem" className={itemClass}>
            <ShieldIcon size={18} />
            Panel admin
          </Link>
        )}
        <form action={logoutAction}>
          <LogoutButton className={itemClass} />
        </form>
      </div>
    </>
  );
}

function LogoutButton({ className }: { className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" role="menuitem" disabled={pending}
      className={`${className} disabled:cursor-wait disabled:opacity-70`}>
      <LogoutIcon size={18} />
      {pending ? "Saliendo…" : "Cerrar sesión"}
    </button>
  );
}

