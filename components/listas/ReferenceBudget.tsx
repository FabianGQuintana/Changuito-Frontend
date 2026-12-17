import { PencilIcon, WalletIcon } from "@/components/ui/Icons";
import { formatPrice } from "@/lib/format";

/** Precio de referencia de la lista y cuánto del margen se lleva la mejor opción. */
export function ReferenceBudget({ reference, spent, onEdit }: { reference: number; spent: number; onEdit: () => void }) {
  const over = reference > 0 && spent > reference;

  return (
    <div className="flex flex-col gap-3 rounded-control border border-white/15 bg-white/[0.05] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-control bg-white/10 text-mostaza"><WalletIcon size={18} /></span>
          <div>
            <p className="text-xs uppercase tracking-wide text-white/65">Precio de referencia</p>
            <p className="text-sm font-semibold tabular-nums">{formatPrice(reference)}</p>
          </div>
        </div>
        <button type="button" onClick={onEdit}
          className="flex h-10 items-center gap-1.5 rounded-control border border-white/25 px-3 text-xs font-semibold text-white hover-sobre-marca">
          <PencilIcon size={14} /> Editar
        </button>
      </div>
      {reference > 0 && spent > 0 && (
        <div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className={`bar-grow h-full rounded-full ${over ? "bg-naranja" : "bg-mostaza"}`}
              style={{ width: `${Math.min(100, (spent / reference) * 100)}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-white/80">
            {over ? `Te pasás ${formatPrice(spent - reference)} de tu referencia` : `Te quedan ${formatPrice(reference - spent)} de margen`}
          </p>
        </div>
      )}
    </div>
  );
}
