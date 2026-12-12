"use client";

import { useRef, useMemo, useEffect } from "react";
import { bestPrices } from "@/lib/catalogo";
import { filterComparisonsByRadius, fromBackendComparison } from "@/lib/comparacion";

export function useComparison(
  comparison: any,
  retails: any[],
  knownProducts: any[],
  DEFAULT_RADIUS_KM = 10,
) {
  const comparisonRequestId = useRef(0);

  useEffect(() => {
    return () => {
      // Limpieza en ListDetailView
    };
  }, []);

  const derived = useMemo(
    () => fromBackendComparison(comparison, retails, knownProducts),
    [comparison, retails, knownProducts],
  );
  const center: any = "Corrientes";
  const { comparisons: nearbyComparisons } = useMemo(
    () => filterComparisonsByRadius(derived.comparisons, center, DEFAULT_RADIUS_KM),
    [derived.comparisons],
  );
  const nearbyRetailIds = useMemo(
    () => new Set(nearbyComparisons.map((c: any) => c.retail.id)),
    [nearbyComparisons],
  );
  const best = useMemo(
    () => bestPrices(derived.prices.filter((p: any) => nearbyRetailIds.has(p.retailId))),
    [derived.prices, nearbyRetailIds],
  );

  const estimate = useMemo(() => {
    const comparable = nearbyComparisons.filter((c: any) => c.comparable);
    const cheapest = nearbyComparisons.find((c: any) => c.cheapest) ?? comparable[0] ?? null;
    const maxTotal = comparable.length ? Math.max(...comparable.map((c: any) => c.total)) : 0;
    return { cheapest, savings: cheapest ? Math.max(0, maxTotal - cheapest.total) : 0, retailsCount: comparable.length };
  }, [nearbyComparisons]);

  return {
    derived,
    nearbyComparisons,
    best,
    estimate,
  };
}
