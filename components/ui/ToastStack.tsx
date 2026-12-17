"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import { useEffect } from "react";
import { AlertIcon, CheckIcon } from "@/components/ui/Icons";
import type { ToastItem, ToastVariant } from "@/components/ui/Toast";

const DURATION_MS: Record<ToastVariant, number> = { success: 3200, error: 5200 };
/** Con botón ("Deshacer") hace falta más tiempo para llegar a tocarlo. */
const ACTION_DURATION_MS = 7000;

/** Pila animada de avisos. Se descarga aparte (con motion) recién cuando aparece el primero. */
export default function ToastStack({ toasts, onDone }: { toasts: ToastItem[]; onDone: (id: number) => void }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastCard key={toast.id} toast={toast} onDone={onDone} />
          ))}
        </AnimatePresence>
      </MotionConfig>
    </LazyMotion>
  );
}

function ToastCard({ toast, onDone }: { toast: ToastItem; onDone: (id: number) => void }) {
  const error = toast.variant === "error";

  useEffect(() => {
    const timer = setTimeout(() => onDone(toast.id), toast.action ? ACTION_DURATION_MS : DURATION_MS[toast.variant]);
    return () => clearTimeout(timer);
  }, [toast.id, toast.variant, toast.action, onDone]);

  return (
    <m.div
      role={error ? "alert" : undefined}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="vidrio-tinta flex w-max max-w-full items-center gap-2.5 rounded-control px-4.5 py-3.5 text-sm text-white md:max-w-md"
    >
      {error
        ? <AlertIcon size={18} strokeWidth={2.4} className="shrink-0 text-naranja" />
        : <CheckIcon size={18} strokeWidth={2.4} className="shrink-0 text-mostaza" />}
      {toast.message}
      {toast.action && (
        <button type="button" onClick={() => { toast.action?.onClick(); onDone(toast.id); }}
          className="pointer-events-auto -my-2 h-9 shrink-0 cursor-pointer rounded-chip px-2 font-bold text-mostaza underline underline-offset-4">
          {toast.action.label}
        </button>
      )}
    </m.div>
  );
}
