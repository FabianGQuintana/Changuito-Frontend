"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/ui/Icons";

/** Mensaje corto que aparece abajo y se va solo. Devuelve [mensaje, mostrar]. */
export function useToast(duration = 3200) {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), duration);
    return () => clearTimeout(timer);
  }, [message, duration]);

  return [message, setMessage] as const;
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="status" className="toast vidrio-tinta fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-[1000] flex w-max max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl px-4.5 py-3.5 text-sm text-white md:bottom-6 md:max-w-md">
      <CheckIcon size={18} strokeWidth={2.4} className="shrink-0 text-mostaza" />
      {message}
    </div>
  );
}
