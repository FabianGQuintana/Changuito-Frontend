"use client";

import { useEffect } from "react";

const KEY = "changuito_wakeup";
const EVERY_MS = 10 * 60 * 1000;

/** Avisa al servidor (una vez cada 10 minutos por pestaña) que despierte el backend antes de que haga falta. */
export function WakeBackend() {
  useEffect(() => {
    try {
      const last = Number(sessionStorage.getItem(KEY) ?? 0);
      if (Date.now() - last < EVERY_MS) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      // Sin sessionStorage se avisa igual
    }
    fetch("/api/wakeup", { cache: "no-store", keepalive: true }).catch(() => {});
  }, []);

  return null;
}
