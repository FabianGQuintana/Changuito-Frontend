"use client";

import { Freshness } from "@/components/ui/Freshness";
import { FlagIcon } from "@/components/ui/Icons";
import { Popover, PopoverClose } from "@/components/ui/Popover";
import type { Price } from "@/lib/catalogo";
import { formatPrice } from "@/lib/format";

/** Un precio que, al tocarlo, dice de dónde salió, de cuándo es y permite reportarlo. */
export function PricePopover({ price, retailName, onReport, className }: {
  price: Price;
  retailName: string;
  onReport?: () => void;
  className?: string;
}) {
  return (
    <Popover title={price.source || "Fuente sin datos"}
      triggerLabel={`${formatPrice(price.value)} en ${retailName}. Ver fuente del precio`}
      triggerClassName={`inline-flex h-9 cursor-pointer items-center rounded-control px-1.5 tabular-nums underline decoration-linea-fuerte decoration-dotted underline-offset-4 outline-foco hover:bg-resalte focus-visible:outline-2 ${className ?? ""}`}
      trigger={formatPrice(price.value)}>
      <Freshness iso={price.lastModifiedAt} />
      {onReport && price.id && (
        <PopoverClose onClick={onReport}
          className="mt-2 flex h-9 cursor-pointer items-center gap-1 rounded-control text-xs font-semibold text-alerta hover:underline">
          <FlagIcon size={14} /> Reportar este precio
        </PopoverClose>
      )}
    </Popover>
  );
}
