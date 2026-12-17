"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

export type ToastVariant = "success" | "error";
export type ToastAction = { label: string; onClick: () => void };
export type ShowToast = (message: string, variant?: ToastVariant, action?: ToastAction) => void;
export type ToastItem = { id: number; message: string; variant: ToastVariant; action?: ToastAction };

const MAX_VISIBLE = 3;
const ToastStack = dynamic(() => import("@/components/ui/ToastStack"), { ssr: false });
const ToastContext = createContext<ShowToast>(() => {});

export function useToast(): ShowToast {
  return useContext(ToastContext);
}

/** Avisos apilados abajo, compartidos por toda la app (sobreviven aunque desaparezca quien los disparó). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [used, setUsed] = useState(false);
  const nextId = useRef(0);

  const show = useCallback<ShowToast>((message, variant = "success", action) => {
    const id = ++nextId.current;
    setUsed(true);
    setToasts((prev) => [...prev, { id, message, variant, action }].slice(-MAX_VISIBLE));
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      {/* La región viva existe desde el principio para que el lector de pantalla anuncie el primer aviso. */}
      <div aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[1000] flex flex-col items-center gap-2 md:bottom-6 [body:has([data-action-bar])_&]:bottom-[calc(9rem+env(safe-area-inset-bottom))] md:[body:has([data-action-bar])_&]:bottom-24">
        {used && <ToastStack toasts={toasts} onDone={dismiss} />}
      </div>
    </ToastContext>
  );
}
