"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useDeferredValue, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRightIcon, ClockIcon, CloseIcon, LocateIcon, MapPinIcon, NavigationIcon, SearchIcon, StarIcon, StoreIcon } from "@/components/ui/Icons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { Stars } from "@/components/ui/Stars";
import { useMediaQuery } from "@/components/ui/useIsDesktop";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useNow } from "@/hooks/useNow";
import {
  COVERAGE, DEFAULT_ORIGIN, directionsUrl, distanceKm, retailAddress, retailCoords, retailStatus, scheduleRows, type Retail,
} from "@/lib/comercios";
import { formatDistance } from "@/lib/format";

// Leaflet usa `window`: el mapa se carga solo en el navegador
const RetailMap = dynamic(() => import("@/components/mapa/RetailMap"), {
  ssr: false,
  loading: () => <div className="esqueleto grid size-full place-items-center text-sm text-tinta-suave">Cargando mapa…</div>,
});

/** A partir de esta distancia al comercio más cercano, el usuario está fuera de la zona con datos. */
const FAR_KM = 50;

const OPEN_OPTIONS = [{ value: "todos", label: "Todos" }, { value: "abiertos", label: "Abiertos ahora" }] as const;

export function MapView({ retails }: { retails: Retail[] }) {
  const geo = useGeolocation();
  const now = useNow();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [chain, setChain] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const wide = useMediaQuery("(min-width: 1024px)", true);
  const q = useDeferredValue(search).trim().toLowerCase();

  const keyOf = (r: Retail) => r.markerKey ?? r.id;

  const chains = useMemo(() => {
    const unique = new Set<string>();
    for (const r of retails) {
      if (r.chain?.trim()) unique.add(r.chain.trim());
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "es"));
  }, [retails]);

  const origin = geo.coords ?? DEFAULT_ORIGIN;
  const distances = useMemo(
    () => Object.fromEntries(retails.map((r) => [keyOf(r), distanceKm(origin, retailCoords(r))])),
    [retails, origin],
  );

  const visible = retails
    .filter((r) => !chain || r.chain === chain)
    .filter((r) => !onlyOpen || (now && retailStatus(r, now).open))
    .filter((r) => !q || `${r.name} ${r.chain ?? ""} ${r.zone} ${retailAddress(r)}`.toLowerCase().includes(q))
    .sort((a, b) => distances[keyOf(a)] - distances[keyOf(b)]);

  const mapSectionRef = useRef<HTMLElement>(null);

  // En mobile el mapa queda arriba de la lista: al elegir un comercio lo llevamos a la vista
  function selectFromList(key: string) {
    setSelectedKey(key);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const selected = visible.find((r) => keyOf(r) === selectedKey) ?? retails.find((r) => keyOf(r) === selectedKey) ?? null;
  const granted = geo.status === "granted";
  // Fuera de la zona con datos: decirlo en vez de mostrar comercios a cientos de km como "cercanos".
  const nearest = Math.min(...Object.values(distances));
  const outsideCoverage = granted && retails.length > 0 && nearest > FAR_KM;
  // Se conserva el último elegido para que la hoja no se vacíe mientras se cierra.
  const [shown, setShown] = useState(selected);
  if (selected && selected !== shown) setShown(selected);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
      <section aria-labelledby="cercanos-titulo"
        className="vidrio entrada-vidrio order-2 flex min-w-0 flex-col rounded-2xl p-3 sm:p-4 lg:order-1 lg:h-[calc(100dvh-14rem)] lg:min-h-[520px]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 id="cercanos-titulo" className="font-titulo text-base font-extrabold">Supermercados cercanos</h2>
            <p className="text-xs text-tinta-suave">{granted ? "Ordenados por distancia a tu ubicación" : `Distancias desde el centro de ${COVERAGE.name}`}</p>
          </div>
          <span className="rounded-full bg-hundido px-2.5 py-0.5 text-xs font-bold" aria-label={`${visible.length} comercios`}>{visible.length}</span>
        </div>

        <div className="relative mt-3">
          <label htmlFor="buscar-comercio" className="sr-only">Buscar comercio o zona</label>
          <SearchIcon size={18} className="absolute left-3.5 top-[15px] text-tinta-suave" />
          <input id="buscar-comercio" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar comercio o zona…"
            className="input h-12 rounded-control pl-10.5 pr-3.5" />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Segmented label="Mostrar comercios" value={onlyOpen ? "abiertos" : "todos"} onValueChange={(v) => setOnlyOpen(v === "abiertos")}
            options={OPEN_OPTIONS} />
          <button type="button" onClick={geo.request} disabled={geo.status === "requesting"}
            className={`flex h-10 min-w-0 items-center justify-center gap-2 rounded-control border px-2.5 text-meta font-semibold transition-colors disabled:cursor-wait sm:justify-start sm:px-3 disabled:opacity-70 ${
              granted ? "border-marca/30 bg-marca/10 text-marca" : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"}`}>
            <LocateIcon size={16} className="shrink-0" />
            <span className="truncate">
              {geo.status === "requesting" ? "Buscando…" : (
                <>
                  <span className="sm:hidden">{granted ? "Actualizar" : "Mi ubicación"}</span>
                  <span className="hidden sm:inline">{granted ? "Actualizar ubicación" : "Usar mi ubicación"}</span>
                </>
              )}
            </span>
          </button>
        </div>
        {geo.message && <p role="status" className="mt-2 rounded-control bg-tinte-acento px-3 py-2 text-xs">{geo.message}</p>}
        {outsideCoverage && (
          <p role="status" className="mt-2 rounded-control bg-tinte-acento px-3 py-2 text-xs">
            Todavía no tenemos comercios cerca tuyo. Por ahora hay precios de {COVERAGE.name}; pronto sumamos más zonas.
          </p>
        )}

        {chains.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por cadena">
            <button type="button" aria-pressed={!chain} onClick={() => setChain(null)}
              className={`h-8 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                !chain ? "border-marca bg-verde text-white" : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"}`}>
              Todas las cadenas
            </button>
            {chains.map((c) => (
              <button key={c} type="button" aria-pressed={chain === c} onClick={() => setChain(chain === c ? null : c)}
                className={`h-8 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                  chain === c ? "border-marca bg-verde text-white" : "border-linea-fuerte bg-papel text-tinta-suave hover:border-marca hover:text-marca"}`}>
                {c}
              </button>
            ))}
          </div>
        )}

        <ul className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {visible.length === 0 ? (
            <li className="rounded-control border border-dashed border-linea-fuerte">
              <EmptyState title="No encontramos comercios" description="Ninguno coincide con lo que buscaste."
                action={(onlyOpen || chain || search) && (
                  <button type="button" onClick={() => { setOnlyOpen(false); setChain(null); setSearch(""); }}
                    className="btn btn-secundario btn-sm">
                    Limpiar filtros
                  </button>
                )} />
            </li>
          ) : visible.map((r, i) => {
            const rKey = keyOf(r);
            const status = now ? retailStatus(r, now) : null;
            const active = rKey === selectedKey;
            return (
              <li key={rKey} className="list-card" style={{ "--i": i } as CSSProperties}>
                <button type="button" aria-pressed={active} onClick={() => selectFromList(rKey)}
                  className={`w-full rounded-control border p-3 text-left transition-colors ${
                    active ? "border-marca/50 bg-marca/5" : "border-linea-fuerte bg-papel hover:border-verde/40"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{r.name}</p>
                      {r.chain && <span className="mt-0.5 inline-block rounded bg-hundido px-1.5 py-0.5 text-[10px] font-semibold text-tinta-suave">{r.chain}</span>}
                    </div>
                    <span className="chip chip-acento rounded-full tabular-nums shrink-0">
                      {formatDistance(distances[rKey])}
                    </span>
                  </div>
                  <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-tinta-suave">
                    <MapPinIcon size={13} className="shrink-0" />
                    <span className="truncate">{retailAddress(r)}{r.zone ? ` · ${r.zone}` : ""}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px]">
                    {status && (
                      <span className={`flex items-center gap-1 font-semibold ${status.open ? "text-marca" : "text-alerta"}`}>
                        <span className={`size-1.5 rounded-full ${status.open ? "bg-verde" : "bg-naranja"}`} /> {status.label}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-tinta-suave">
                      <StarIcon size={12} filled /> {r.reviewsCount ? r.averageScore.toFixed(1).replace(".", ",") : "Sin opiniones"}
                    </span>
                    <span className="flex items-center gap-1 text-tinta-suave"><ClockIcon size={12} /> {scheduleRows(r)[0]?.hours}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section ref={mapSectionRef} aria-label="Mapa"
        className="tarjeta p-0 appear relative isolate order-1 h-80 min-w-0 scroll-mt-4 overflow-hidden sm:h-96 lg:order-2 lg:h-[calc(100dvh-14rem)] lg:min-h-[520px] [animation-delay:60ms]">
        <RetailMap retails={visible} distances={distances} selectedId={selectedKey} onSelect={setSelectedKey} user={geo.coords} />

        {wide && selected && (
          <div className="vidrio-denso entrada-vidrio absolute inset-x-2 bottom-2 z-[500] rounded-2xl p-3 sm:bottom-3 sm:p-4 sm:inset-x-auto sm:left-4 sm:w-80">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 truncate font-titulo text-[15px] font-extrabold">{selected.name}</p>
              <button type="button" aria-label="Cerrar tarjeta" onClick={() => setSelectedKey(null)}
                className="grid size-9 shrink-0 place-items-center rounded-full text-tinta-suave hover:bg-hundido"><CloseIcon size={16} /></button>
            </div>
            <RetailSummary retail={selected} distance={distances[keyOf(selected)]} now={now} />
          </div>
        )}
      </section>

      {!wide && shown && (
        <Sheet open={selected !== null} onOpenChange={(open) => { if (!open) setSelectedKey(null); }} title={shown.name}>
          <RetailSummary retail={shown} distance={distances[keyOf(shown)]} now={now} />
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold"><ClockIcon size={15} className="text-marca" /> Horarios</p>
            <dl className="mt-2 flex flex-col gap-1.5 text-sm">
              {scheduleRows(shown).map((row) => (
                <div key={row.label} className="flex justify-between gap-3 border-b border-dashed border-linea-fuerte pb-1.5 last:border-0">
                  <dt className="text-tinta-suave">{row.label}</dt>
                  <dd className="font-semibold tabular-nums">{row.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Sheet>
      )}
    </div>
  );
}

/** Dirección, estado y accesos del comercio elegido. */
function RetailSummary({ retail, distance, now }: { retail: Retail; distance: number; now: ReturnType<typeof useNow> }) {
  const status = now ? retailStatus(retail, now) : null;

  return (
    <div>
      <p className="flex min-w-0 items-center gap-1 text-xs text-tinta-suave">
        <MapPinIcon size={13} className="shrink-0" />
        <span className="line-clamp-2">{retailAddress(retail)}{retail.zone ? ` · ${retail.zone}` : ""}</span>
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
        <span className="chip chip-acento rounded-full tabular-nums">{formatDistance(distance)}</span>
        {retail.chain && <span className="rounded-full bg-hundido px-2 py-0.5 font-semibold text-tinta-suave">{retail.chain}</span>}
        {status && <span className={`font-semibold ${status.open ? "text-marca" : "text-alerta"}`}>{status.label}</span>}
        {retail.reviewsCount > 0 && <Stars value={retail.averageScore} />}
      </div>
      <div className="mt-3 flex gap-2">
        <Link href={`/comercios/${retail.id}`} className="btn btn-primario flex-1 justify-center gap-1.5">
          <StoreIcon size={15} /> Ver comercio <ArrowRightIcon size={15} />
        </Link>
        <a href={directionsUrl(retail)} target="_blank" rel="noreferrer"
          className="flex h-10 items-center gap-1.5 rounded-control border border-linea-fuerte px-3 text-meta font-semibold hover:bg-hundido">
          <NavigationIcon size={15} /> Ir
        </a>
      </div>
    </div>
  );
}
