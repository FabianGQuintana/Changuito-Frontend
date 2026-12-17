"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { OPEN_SEARCH_EVENT } from "@/components/busqueda/openSearch";

// La búsqueda se descarga recién la primera vez que se abre.
const CommandSearch = dynamic(() => import("@/components/busqueda/CommandSearch"), { ssr: false });

/** Escucha Ctrl+K / ⌘K y el botón de la barra. */
export function SearchHost() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const disabled = pathname.startsWith("/admin") || pathname === "/login" || pathname === "/register";

  useEffect(() => {
    if (disabled) return;
    const show = () => {
      setUsed(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, show);
    };
  }, [disabled]);

  return used && !disabled ? <CommandSearch open={open} onOpenChange={setOpen} /> : null;
}
