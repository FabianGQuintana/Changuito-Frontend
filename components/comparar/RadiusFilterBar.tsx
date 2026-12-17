"use client";

import { LocateIcon, MapPinIcon } from "@/components/ui/Icons";
import { RADIUS_OPTIONS } from "@/lib/comparacion";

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
  return (
    <div className="vidrio entrada-vidrio sticky top-[76px] z-30 flex flex-col gap-2.5 rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-tinta-suave">
            <MapPinIcon size={15} className="text-marca" /> Radio de búsqueda:
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Radio de distancia">
            {RADIUS_OPTIONS.map((option) => {
              const active = radiusKm === option;
              const label = option === null ? "Toda la provincia" : `${option} km`;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onRadiusChange(option)}
                  className={`h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "border-marca/30 bg-tinte-marca text-marca"
                      : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onRequestLocation}
          disabled={requestingLocation}
          className={`flex h-9 items-center gap-1.5 rounded-control border px-3 text-xs font-semibold transition-colors disabled:cursor-wait disabled:opacity-70 ${
            usingUserLocation
              ? "border-marca/30 bg-marca/10 text-marca"
              : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"
          }`}
        >
          <LocateIcon size={14} />
          {requestingLocation
            ? "Buscando ubicación…"
            : usingUserLocation
              ? "Actualizar ubicación"
              : "Usar mi ubicación"}
        </button>
      </div>

      <p className="text-xs text-tinta-suave">
        {usingUserLocation ? "Distancias calculadas desde tu ubicación actual." : "Distancias calculadas desde el centro de Corrientes."}
        {radiusKm !== null && (
          <>
            {" "}Mostrando <strong className="text-tinta">{shownCount}</strong>{" "}
            {shownCount === 1 ? "comercio" : "comercios"} a menos de {radiusKm} km
            {hiddenCount > 0 ? ` (${hiddenCount} más afuera de este radio)` : ""}.
          </>
        )}
      </p>

      {locationMessage && (
        <p role="status" className="rounded-control bg-tinte-acento px-3 py-1.5 text-xs text-tinta">
          {locationMessage}
        </p>
      )}
    </div>
  );
}
