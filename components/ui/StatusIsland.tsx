"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/brand/Logo";

export type IslandMessage = { title: string; detail?: string; busy?: boolean };
/** Si hay dos mensajes a la vez gana el primero: el arranque del servidor explica por qué lo demás tarda. */
const SOURCES = ["server", "compare"] as const;
type Source = (typeof SOURCES)[number];
type Options = { delayMs?: number; ttlMs?: number };
export type SetIsland = (source: Source, message: IslandMessage | null, options?: Options) => void;

const IslandContext = createContext<SetIsland>(() => {});

export function useStatusIsland(): SetIsland {
  return useContext(IslandContext);
}

/** Cápsula bajo la barra de navegación que cuenta qué está haciendo la app. */
export function StatusIslandProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Partial<Record<Source, IslandMessage>>>({});
  const timers = useRef(new Map<Source, ReturnType<typeof setTimeout>[]>());

  const set = useCallback<SetIsland>((source, message, { delayMs = 0, ttlMs } = {}) => {
    timers.current.get(source)?.forEach(clearTimeout);
    const pending: ReturnType<typeof setTimeout>[] = [];
    timers.current.set(source, pending);
    const apply = (next: IslandMessage | null) =>
      setMessages((prev) => ({ ...prev, [source]: next ?? undefined }));

    if (!message) return apply(null);
    if (delayMs) pending.push(setTimeout(() => apply(message), delayMs));
    else apply(message);
    if (ttlMs) pending.push(setTimeout(() => apply(null), delayMs + ttlMs));
  }, []);

  const active = SOURCES.map((source) => messages[source]).find(Boolean);

  return (
    <IslandContext value={set}>
      {children}
      <Island message={active} />
    </IslandContext>
  );
}

function Island({ message }: { message: IslandMessage | undefined }) {
  // Se conserva el último mensaje para que la cápsula no se vacíe mientras se va.
  const [last, setLast] = useState(message);
  if (message && message !== last) setLast(message);

  const content = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setSize({ width: el.offsetWidth, height: el.offsetHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[4.75rem] z-40 flex justify-center px-4">
      <div
        className={`vidrio-tinta overflow-hidden rounded-3xl text-white shadow-lg transition-[width,height,opacity,translate,scale] duration-300 ease-[cubic-bezier(.3,1.2,.5,1)] motion-reduce:transition-none ${
          message ? "opacity-100" : "-translate-y-3 scale-90 opacity-0"
        }`}
        style={size ?? undefined}>
        <div ref={content} className="flex w-max max-w-[calc(100vw-2rem)] items-center gap-2.5 py-2 pr-4 pl-3">
          {last && (
            <>
              <span aria-hidden="true" className={last.busy ? "animate-pulse motion-reduce:animate-none" : ""}>
                <LogoMark size={22} animated={last.busy} />
              </span>
              <p className="min-w-0 text-meta leading-snug">
                <span className="block font-bold">{last.title}</span>
                {last.detail && <span className="block text-white/75">{last.detail}</span>}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
