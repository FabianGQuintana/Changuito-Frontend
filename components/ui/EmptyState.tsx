import type { ReactNode } from "react";
import { Changuito, type ChanguitoState } from "@/components/auth/Changuito";

/** Pantalla sin datos: el Changuito, una frase y una sola acción. */
export function EmptyState({ title, description, action, mascot = "idle" }: {
  title: string;
  description?: string;
  action?: ReactNode;
  mascot?: ChanguitoState;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <Changuito state={mascot} className="h-auto w-28" />
      <p className="font-bold">{title}</p>
      {description && <p className="max-w-sm text-sm text-tinta-suave">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
