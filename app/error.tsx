"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";

/** Reintentos automáticos antes de dejarle el botón al usuario (cubre el arranque en frío del backend). */
const AUTO_RETRIES = 3;
const AUTO_RETRY_MS = 6_000;

/**
 * Pantalla de error para cualquier ruta pública. Si el backend estaba durmiendo o no respondió, la
 * página vuelve a pedir los datos sola unas veces; después queda el botón "Reintentar".
 */
export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const tries = useRef(0);
  const [waiting, setWaiting] = useState(true);

  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  useEffect(() => {
    if (tries.current >= AUTO_RETRIES) {
      setWaiting(false);
      return;
    }
    const timer = setTimeout(() => {
      tries.current += 1;
      retry();
    }, AUTO_RETRY_MS);
    return () => clearTimeout(timer);
    // retry usa solo referencias estables; el efecto se rearma cada vez que el error vuelve a aparecer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <section role="alert" aria-live="polite" className="flex max-w-md flex-col items-center gap-3">
        <h1 className="font-titulo text-2xl font-extrabold">No pudimos cargar los datos</h1>
        <p className="text-tinta-suave">
          {waiting
            ? "El servidor se está despertando. Vamos a intentar de nuevo solos en unos segundos."
            : "El servidor no respondió. Revisá tu conexión y probá de nuevo."}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => { tries.current = 0; setWaiting(true); retry(); }} className="btn btn-primario">
            Reintentar
          </button>
          {/* Carga completa a propósito: con el error activo, el router puede quedar roto. */}
          {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
          <button type="button" onClick={() => window.location.assign("/")} className="btn btn-secundario">Ir al inicio</button>
        </div>
      </section>
    </main>
  );
}
