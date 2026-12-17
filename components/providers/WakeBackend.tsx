"use client";

import { useEffect } from "react";
import { useStatusIsland } from "@/components/ui/StatusIsland";

const KEY = "changuito_wakeup";
const EVERY_MS = 10 * 60 * 1000;
/** Si el backend responde antes de esto no se muestra nada: ya estaba despierto. */
const SLOW_MS = 2500;

/** Despierta el backend (una vez cada 10 minutos por pestaña) y avisa en la isla si tarda. */
export function WakeBackend() {
  const setIsland = useStatusIsland();

  useEffect(() => {
    try {
      const last = Number(sessionStorage.getItem(KEY) ?? 0);
      if (Date.now() - last < EVERY_MS) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      // Sin sessionStorage se avisa igual
    }

    const startedAt = Date.now();
    setIsland("server", {
      title: "Despertando el servidor…",
      detail: "La primera visita puede tardar un minuto.",
      busy: true,
    }, { delayMs: SLOW_MS });

    fetch("/api/wakeup", { cache: "no-store", keepalive: true })
      .then((res) => {
        if (res.ok && Date.now() - startedAt >= SLOW_MS) setIsland("server", { title: "Servidor listo" }, { ttlMs: 2500 });
        else setIsland("server", null);
      })
      .catch(() => setIsland("server", null));
  }, [setIsland]);

  return null;
}
