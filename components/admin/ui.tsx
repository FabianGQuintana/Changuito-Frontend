import type { ReactNode } from "react";
import { SortHeader } from "@/components/admin/SortHeader";

// Estilos compartidos del panel (misma paleta que el resto de Changuito)
export const btnPrimary = "btn btn-primario";
export const btnSecondary = "btn btn-secundario";
export const btnRowEdit = "btn btn-secundario btn-sm text-marca";
export const btnRowOk = "btn btn-primario btn-sm";
export const btnRowDanger = "btn btn-secundario btn-sm text-alerta hover:bg-tinte-alerta";
export const inputClass = "input";

type Tone = "green" | "mustard" | "sand" | "red";
const tones: Record<Tone, string> = {
  green: "chip-marca",
  mustard: "chip-acento",
  sand: "bg-hundido text-tinta",
  red: "chip-alerta",
};

/** Etiqueta de color (estado, rol, valor sugerido). */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`chip ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** Etiqueta con borde (fuente de datos / origen del precio). */
export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-full border border-linea-fuerte px-2 py-0.5 text-kicker font-semibold text-tinta-suave">
      {children}
    </span>
  );
}

/** Tarjeta blanca que envuelve la barra de herramientas y la tabla. */
export function Panel({ children }: { children: ReactNode }) {
  return <section className="tarjeta flex flex-col gap-4 bg-papel p-4 sm:p-5">{children}</section>;
}

/** Tabla accesible con scroll horizontal en pantallas chicas. */
export function DataTable({ caption, heads, children, empty }: {
  caption: string;
  /** Texto, o columna ordenable si trae `sort`. */
  heads: (string | { label: string; sort: string })[];
  children: ReactNode;
  /** Se muestra cuando no hay filas. */
  empty?: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-linea-fuerte text-xs font-semibold text-tinta-suave">
            {heads.map((h) => (
              typeof h === "string"
                ? <th key={h} scope="col" className="px-2 pb-2.5 font-semibold">{h}</th>
                : <SortHeader key={h.sort} column={h.sort} label={h.label} />
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {empty}
    </div>
  );
}

export const rowClass = "border-b border-divisor align-middle hover:bg-fila-hover";
export const cellClass = "px-2 py-3";

export function EmptyRows({ message = "No hay registros con ese filtro." }: { message?: string }) {
  return <p className="px-2 py-8 text-center text-sm text-tinta-suave">{message}</p>;
}
