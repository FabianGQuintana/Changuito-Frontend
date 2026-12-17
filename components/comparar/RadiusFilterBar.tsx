"use client";

import { LocateIcon } from "@/components/ui/Icons";
import { Slider } from "@/components/ui/Slider";
import { COVERAGE } from "@/lib/comercios";
import { DEFAULT_RADIUS_KM, MAX_RADIUS_KM } from "@/lib/comparacion";

export function RadiusFilterBar({
  radiusKm,
  onRadiusChange,
  usingUserLocation,
  requestingLocation,
  locationMessage,
  onRequestLocation,
  shownCount,
  hiddenCount,
}: {
  radiusKm: number | null;
  onRadiusChange: (radius: number | null) => void;
  usingUserLocation: boolean;
  requestingLocation: boolean;
  locationMessage: string | null;
  onRequestLocation: () => void;
  shownCount: number;
  hiddenCount: number;
}) {
  const everywhere = radiusKm === null;
  const chip = (active: boolean) =>
    `flex h-9 items-center gap-1.5 rounded-control border px-3 text-xs font-semibold transition-colors ${
      active ? "border-marca/30 bg-tinte-marca text-marca" : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"
    }`;

  return (
    <div className="vidrio entrada-vidrio z-30 flex flex-col gap-2.5 rounded-tarjeta p-4 md:sticky md:top-[76px]">
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-5">
      <div className="min-w-0 flex-1">
      <Slider label="Radio de búsqueda" value={radiusKm ?? MAX_RADIUS_KM} onValueChange={onRadiusChange}
        min={1} max={MAX_RADIUS_KM} marks={[1, 5, DEFAULT_RADIUS_KM, MAX_RADIUS_KM]}
        formatMark={(km) => `${km} km`}
        format={(km) => (everywhere && km === MAX_RADIUS_KM ? "Sin límite" : `${km} km`)} />
      </div>

      <div className="flex shrink-0 flex-wrap gap-2">
        <button type="button" aria-pressed={everywhere} onClick={() => onRadiusChange(everywhere ? DEFAULT_RADIUS_KM : null)}
          className={chip(everywhere)}>
          Sin límite
        </button>
        <button type="button" onClick={onRequestLocation} disabled={requestingLocation}
          className={`${chip(usingUserLocation)} disabled:cursor-wait disabled:opacity-70`}>
          <LocateIcon size={14} />
          {requestingLocation ? "Buscando ubicación…" : usingUserLocation ? "Actualizar ubicación" : "Usar mi ubicación"}
        </button>
      </div>
      </div>

      <p className="text-xs text-tinta-suave">
        {usingUserLocation ? "Distancias calculadas desde tu ubicación actual." : `Distancias calculadas desde el centro de ${COVERAGE.name}.`}
        {radiusKm !== null && (
          <>
            {" "}Mostrando <strong className="text-tinta">{shownCount}</strong>{" "}
            {shownCount === 1 ? "comercio" : "comercios"} a menos de {radiusKm} km
            {hiddenCount > 0 ? ` (${hiddenCount} más afuera de este radio)` : ""}.
          </>
        )}
      </p>

      {locationMessage && (
        <p role="status" className="rounded-control bg-tinte-acento px-3 py-1.5 text-xs text-tinta">{locationMessage}</p>
      )}
    </div>
  );
}
