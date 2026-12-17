"use client";

import Link from "next/link";
import { PriceMatrix } from "@/components/comparar/PriceMatrix";
import { RetailCard } from "@/components/comparar/RetailCard";
import type { ReportTarget } from "@/components/comparar/ReportPriceModal";
import { useReorderAnimation } from "@/components/comparar/useReorderAnimation";
import { Tabs } from "@/components/ui/Tabs";
import { useUser } from "@/components/providers/UserProvider";
import { MapPinIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/catalogo";
import type { fromBackendComparison } from "@/lib/comparacion";
import type { ShoppingListItem } from "@/lib/listas";

export type CompareMode = "comercio" | "producto";

export function ComparisonResults({
  mode,
  onModeChange,
  comparisons,
  items,
  prices,
  products,
  expanded,
  onToggle,
  onRequestReport,
}: {
  mode: CompareMode;
  onModeChange: (mode: CompareMode) => void;
  comparisons: ReturnType<typeof fromBackendComparison>["comparisons"];
  items: ShoppingListItem[];
  prices: ReturnType<typeof fromBackendComparison>["prices"];
  products: Product[];
  expanded: string | null;
  onToggle: (retailId: string) => void;
  onRequestReport: (target: ReportTarget, isLoggedIn: boolean) => void;
}) {
  const user = useUser();
  const handleReport = (target: ReportTarget) => onRequestReport(target, Boolean(user));

  return (
    <Tabs label="Tipo de comparación" value={mode} onValueChange={(value) => onModeChange(value as CompareMode)} items={[
      {
        value: "comercio",
        label: "Por comercio",
        content: (
          <RetailRanking comparisons={comparisons} items={items} prices={prices} products={products}
            expanded={expanded} onToggle={onToggle} onReport={handleReport} />
        ),
      },
      {
        value: "producto",
        label: "Producto por producto",
        content: (
          <div className="appear flex flex-col gap-4">
            <PriceMatrix items={items} retails={comparisons.map((c) => c.retail)} prices={prices} products={products} onReport={handleReport} />
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-linea-fuerte bg-papel px-4 py-3">
              <p className="text-sm text-tinta-suave">El total de cada comercio suma solo los productos que tienen precio.</p>
              <Link href="/mapa" className="flex h-10 items-center gap-1.5 text-sm font-semibold text-marca hover:underline">
                <MapPinIcon size={16} /> Ver comercios en el mapa
              </Link>
            </div>
          </div>
        ),
      },
    ]} />
  );
}

function RetailRanking({ comparisons, items, prices, products, expanded, onToggle, onReport }: {
  comparisons: ReturnType<typeof fromBackendComparison>["comparisons"];
  items: ShoppingListItem[];
  prices: ReturnType<typeof fromBackendComparison>["prices"];
  products: Product[];
  expanded: string | null;
  onToggle: (retailId: string) => void;
  onReport: (target: ReportTarget) => void;
}) {
  const { container, register } = useReorderAnimation(comparisons.map((c) => c.retail.id).join());
  // Un solo borde animado por pantalla, aunque haya empate.
  const winnerId = comparisons.find((c) => c.cheapest)?.retail.id;

  return (
    <div ref={container} className="appear relative flex flex-col gap-3">
      <h2 className="sr-only">Comercios comparados</h2>
      {comparisons.map((c, i) => (
        <div key={c.retail.id} ref={register(c.retail.id)} className={c.retail.id === winnerId ? "borde-ganador" : ""}>
          <RetailCard comparison={c} rank={i + 1} items={items} prices={prices} products={products}
            expanded={expanded === c.retail.id} onToggle={() => onToggle(c.retail.id)} onReport={onReport} />
        </div>
      ))}
    </div>
  );
}
