import type { ReactNode } from "react";

/** Etiqueta + campo + error o ayuda. Los ids siguen el patrón `${id}-error` / `${id}-ayuda`. */
export function Field({ id, label, labelSize = "text-meta", error, hint, children }: {
  id: string; label: string; labelSize?: "text-meta" | "text-sm"; error?: string | null; hint?: string; children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`${labelSize} font-semibold`}>{label}</label>
      {children}
      {error
        ? <span id={`${id}-error`} className="text-xs font-medium text-alerta">{error}</span>
        : hint && <span id={`${id}-ayuda`} className="text-xs text-tinta-suave">{hint}</span>}
    </div>
  );
}

export function ModalButtons({ onCancel, submitLabel, pending = false }: { onCancel: () => void; submitLabel: string; pending?: boolean }) {
  return (
    <div className="flex flex-wrap justify-end gap-2.5">
      <button type="button" onClick={onCancel}
        className="btn btn-secundario">Cancelar</button>
      <button type="submit" disabled={pending}
        className="btn btn-primario">{submitLabel}</button>
    </div>
  );
}
