"use client";

import { useEffect, useRef } from "react";

/** Después de enviar un formulario con errores, lleva el foco al primer campo inválido. */
export function useFocusFirstError(state: { errors: object }) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);
  return ref;
}
