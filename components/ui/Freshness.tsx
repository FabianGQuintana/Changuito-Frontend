import { ClockIcon } from "@/components/ui/Icons";
import { parseApiDate } from "@/lib/admin";
import { formatRelativeDate } from "@/lib/format";

const DAY_MS = 86_400_000;

function level(iso: string) {
  const age = Date.now() - parseApiDate(iso).getTime();
  if (age < DAY_MS) return { tone: "bg-tinte-marca text-marca", hint: "Actualizado en el último día" };
  if (age < 7 * DAY_MS) return { tone: "bg-tinte-acento text-tinta", hint: "Actualizado esta semana" };
  return { tone: "bg-tinte-alerta text-alerta", hint: "Precio de hace más de una semana" };
}

/** Qué tan reciente es un precio: hoy, esta semana o viejo. */
export function Freshness({ iso }: { iso: string | null | undefined }) {
  if (!iso) return <span className="text-kicker text-tinta-suave">Sin fecha de actualización</span>;
  const { tone, hint } = level(iso);

  return (
    <span title={hint} suppressHydrationWarning
      className={`inline-flex items-center gap-1 rounded-chip px-2 py-0.5 text-kicker font-semibold ${tone}`}>
      <ClockIcon size={12} />
      <span suppressHydrationWarning>{formatRelativeDate(iso)}</span>
      <span className="sr-only">. {hint}</span>
    </span>
  );
}
