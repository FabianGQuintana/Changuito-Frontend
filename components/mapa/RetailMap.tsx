"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Coords } from "@/hooks/useGeolocation";
import { DEFAULT_ORIGIN, hasValidCoords, retailAddress, retailCoords, type Retail } from "@/lib/comercios";
import { formatDistance } from "@/lib/format";

// Mapa con Leaflet + OpenStreetMap. Se importa con next/dynamic (ssr: false) desde MapView.

// Leaflet necesita HTML como texto: estos son los trazos del ícono Store de Lucide.
const STORE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/></svg>';

const storeIcon = (active: boolean) => L.divIcon({
  className: "",
  html: `<div class="store-marker${active ? " store-marker--active" : ""}">${STORE_SVG}</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -30],
});

const userIcon = L.divIcon({ className: "", html: '<div class="user-marker"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

export default function RetailMap({ retails, distances, selectedId, onSelect, user }: {
  retails: Retail[];
  distances: Record<string, number>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  user: Coords | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef(new Map<string, L.Marker>());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Crear el mapa una sola vez
  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: false, scrollWheelZoom: true })
      .setView([DEFAULT_ORIGIN.lat, DEFAULT_ORIGIN.lng], 13);
    L.control.zoom({ position: "topright", zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(map);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    const markers = markersRef.current;
    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
      userMarkerRef.current = null;
    };
  }, []);

  // Marcadores de los comercios
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = markersRef.current;
    markers.forEach((m) => m.remove());
    markers.clear();
    for (const retail of retails) {
      if (!hasValidCoords(retail)) continue;
      const key = retail.markerKey ?? retail.id;
      const { lat, lng } = retailCoords(retail);
      const marker = L.marker([lat, lng], { icon: storeIcon(false), title: retail.name, keyboard: true })
        .bindPopup(
          `<strong>${escapeHtml(retail.name)}</strong><br>${escapeHtml(retailAddress(retail))}<br>` +
          `<span style="color:var(--marca)">${formatDistance(distances[key] ?? 0)} ${user ? "de tu ubicación" : "del centro"}</span>`,
        )
        .on("click", () => onSelectRef.current(key))
        .addTo(map);
      markers.set(key, marker);
    }
  }, [retails, distances, user]);

  // Resaltar y centrar el comercio elegido
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      marker.setIcon(storeIcon(id === selectedId));
      marker.setZIndexOffset(id === selectedId ? 400 : 0);
    });
    const retail = retails.find((r) => (r.markerKey ?? r.id) === selectedId);
    if (retail && hasValidCoords(retail) && mapRef.current) {
      const { lat, lng } = retailCoords(retail);
      mapRef.current.flyTo([lat, lng], 15, { duration: 0.8 });
    }
  }, [selectedId, retails, distances]);

  // Ubicación del usuario
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !user) return;
    userMarkerRef.current?.remove();
    userMarkerRef.current = L.marker([user.lat, user.lng], { icon: userIcon, zIndexOffset: 500, title: "Tu ubicación" })
      .bindPopup("Tu ubicación")
      .addTo(map);
    map.flyTo([user.lat, user.lng], 14, { duration: 0.8 });
  }, [user]);

  return (
    <div className="relative size-full">
      <div ref={containerRef} className="size-full" role="application" aria-label="Mapa de supermercados" />
      <div className="pointer-events-none absolute left-2 top-2 z-[400] flex max-w-[calc(100%-4.5rem)] items-center gap-2 whitespace-nowrap rounded-full sm:left-3 sm:top-3 border border-linea-fuerte bg-papel/95 px-3 py-1.5 text-kicker text-tinta-suave shadow-sm">
        <span className="size-2.5 rounded-full bg-naranja" /> {user ? "Tu ubicación" : "Centro"}
        <span className="ml-1 size-2.5 rounded-[3px] bg-verde" /> Supermercados
      </div>
    </div>
  );
}
