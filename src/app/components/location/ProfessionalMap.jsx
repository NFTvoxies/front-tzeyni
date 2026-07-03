"use client";

// ============================================================
// src/components/location/ProfessionalMap.jsx
//
// MapLibre GL JS map (free tiles, no API key needed for display)
// Shows professional markers + optional travel radius circles
//
// Usage:
//   <ProfessionalMap
//     professionals={[...]}
//     clientLocation={{ lat, lng }}  // optional
//     onProSelect={(pro) => ...}
//     showRadiusCircles={true}
//     className="h-96 rounded-2xl"
//   />
// ============================================================

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { haversineKm, formatDistance } from "@/lib/geo";

// OpenFreeMap — completely free, no API key, good global + Morocco coverage
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

// Default center: Casablanca
const DEFAULT_CENTER = { lng: -7.5898, lat: 33.5731 };

export default function ProfessionalMap({
  professionals = [],
  clientLocation = null,
  onProSelect,
  showRadiusCircles = true,
  zoom = 11,
  className = "h-96 rounded-2xl overflow-hidden",
}) {
  const mapContainerRef = useRef(null);
  const mapRef          = useRef(null);
  const markersRef      = useRef([]);
  const [selectedPro, setSelectedPro] = useState(null);
  const [mapLoaded,   setMapLoaded]   = useState(false);
  const [mapError,    setMapError]    = useState(false);

  // ── Initialize MapLibre on mount ────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Dynamic import to avoid SSR issues
    let map;
    import("maplibre-gl").then((maplibregl) => {
      // Import CSS
      import("maplibre-gl/dist/maplibre-gl.css").catch(() => {});

      const center = clientLocation
        ? [clientLocation.lng, clientLocation.lat]
        : [DEFAULT_CENTER.lng, DEFAULT_CENTER.lat];

      map = new maplibregl.Map({
        container:      mapContainerRef.current,
        style:          MAP_STYLE,
        center,
        zoom,
        attributionControl: false,
      });

      // Compact attribution
      map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        "bottom-right"
      );

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

      map.on("load", () => {
        mapRef.current = map;
        setMapLoaded(true);
      });

      map.on("error", (e) => {
        console.error("[ProfessionalMap] MapLibre error:", e);
        setMapError(true);
      });
    }).catch((err) => {
      console.error("[ProfessionalMap] Failed to load maplibre-gl:", err);
      setMapError(true);
    });

    return () => {
      if (map) map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Add/update markers when map loads or professionals change ──
  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;

    // Remove old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Remove old radius layers
    if (map.getLayer("radius-fill"))   map.removeLayer("radius-fill");
    if (map.getLayer("radius-stroke")) map.removeLayer("radius-stroke");
    if (map.getSource("radius-source")) map.removeSource("radius-source");

    import("maplibre-gl").then((maplibregl) => {
      // ── Client location pin ─────────────────────────────
      if (clientLocation) {
        const el = createClientPin();
        const m = new maplibregl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([clientLocation.lng, clientLocation.lat])
          .addTo(map);
        markersRef.current.push(m);
      }

      // ── Professional markers ────────────────────────────
      professionals.forEach((pro) => {
        if (!pro.lat || !pro.lng) return;

        const el = createProMarker(pro, clientLocation);
        el.addEventListener("click", () => {
          setSelectedPro(pro);
          onProSelect?.(pro);
          map.flyTo({ center: [pro.lng, pro.lat], zoom: 13, duration: 800 });
        });

        const popup = new maplibregl.Popup({
          offset: 45,
          closeButton: false,
          className: "tzeyni-popup",
        }).setHTML(buildPopupHtml(pro, clientLocation));

        const m = new maplibregl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([pro.lng, pro.lat])
          .setPopup(popup)
          .addTo(map);

        markersRef.current.push(m);
      });

      // ── Travel radius circles (GeoJSON) ─────────────────
      if (showRadiusCircles) {
        const radiusFeatures = professionals
          .filter((p) => p.lat && p.lng && p.travelRadius)
          .map((p) => createCircleFeature(p.lng, p.lat, p.travelRadius));

        if (radiusFeatures.length > 0) {
          map.addSource("radius-source", {
            type: "geojson",
            data: { type: "FeatureCollection", features: radiusFeatures },
          });
          map.addLayer({
            id:     "radius-fill",
            type:   "fill",
            source: "radius-source",
            paint:  { "fill-color": "#C6934F", "fill-opacity": 0.08 },
          });
          map.addLayer({
            id:     "radius-stroke",
            type:   "line",
            source: "radius-source",
            paint:  { "line-color": "#C6934F", "line-opacity": 0.4, "line-width": 1.5, "line-dasharray": [3, 3] },
          });
        }
      }
    });

    // Fit bounds to show all professionals
    if (professionals.some((p) => p.lat && p.lng)) {
      import("maplibre-gl").then((maplibregl) => {
        const bounds = new maplibregl.LngLatBounds();
        professionals.forEach((p) => { if (p.lat && p.lng) bounds.extend([p.lng, p.lat]); });
        if (clientLocation) bounds.extend([clientLocation.lng, clientLocation.lat]);
        map.fitBounds(bounds, { padding: 60, maxZoom: 14, duration: 600 });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapLoaded, professionals, clientLocation, showRadiusCircles]);

  // ── Fallback: map failed to load ─────────────────────────
  if (mapError) {
    return (
      <div className={`${className} bg-neutral-100 flex items-center justify-center`}>
        <div className="text-center text-neutral-500">
          <Icon icon="solar:map-point-wave-linear" className="w-12 h-12 mx-auto mb-2 text-neutral-300" />
          <p className="text-sm">Carte non disponible</p>
          <p className="text-xs">Vérifiez votre connexion</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Map container */}
      <div ref={mapContainerRef} className="absolute inset-0" />

      {/* Loading skeleton */}
      {!mapLoaded && (
        <div className="absolute inset-0 bg-neutral-100 flex items-center justify-center">
          <div className="text-center">
            <Icon icon="solar:spinner-bold" className="w-8 h-8 text-[#C6934F] animate-spin mx-auto mb-2" />
            <p className="text-xs text-neutral-500">Chargement de la carte...</p>
          </div>
        </div>
      )}

      {/* Pro count badge */}
      {mapLoaded && professionals.length > 0 && (
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm
          rounded-full px-3 py-1.5 shadow-sm flex items-center gap-1.5
          text-xs font-medium text-neutral-700 border border-neutral-100 z-10">
          <Icon icon="solar:users-group-rounded-bold-duotone" className="w-3.5 h-3.5 text-[#C6934F]" />
          {professionals.filter((p) => p.lat && p.lng).length} professionnelle(s) à proximité
        </div>
      )}

      {/* MapLibre CSS injection */}
      <style>{`
        .tzeyni-popup .maplibregl-popup-content {
          border-radius: 12px;
          padding: 12px 14px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.12);
          border: 1px solid #f3f4f6;
          font-family: inherit;
          min-width: 180px;
        }
        .tzeyni-popup .maplibregl-popup-tip { border-top-color: white; }
      `}</style>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────

function createProMarker(pro, clientLocation) {
  const dist = clientLocation && pro.lat
    ? haversineKm(clientLocation.lat, clientLocation.lng, pro.lat, pro.lng)
    : null;

  const el = document.createElement("div");
  el.className = "cursor-pointer transition-transform hover:scale-110 active:scale-95";
  el.innerHTML = `
    <div class="relative flex flex-col items-center">
      <div class="w-10 h-10 rounded-full border-3 border-white shadow-lg overflow-hidden bg-[#FFF4E6]">
        <img src="${pro.avatar || "/assets/image/default-avatar.png"}"
          alt="${pro.full_name}"
          class="w-full h-full object-cover"
          onerror="this.src='/assets/image/default-avatar.png'"
        />
      </div>
      ${dist !== null ? `
        <div class="mt-0.5 px-1.5 py-0.5 bg-[#C6934F] text-white text-[9px] font-bold rounded-full shadow-sm whitespace-nowrap">
          ${formatDistance(dist)}
        </div>` : ""}
      <div class="w-0 h-0 -mt-0.5" style="
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 6px solid #C6934F;
      "></div>
    </div>`;
  return el;
}

function createClientPin() {
  const el = document.createElement("div");
  el.innerHTML = `
    <div class="relative flex flex-col items-center">
      <div class="w-5 h-5 rounded-full bg-blue-500 border-2 border-white shadow-md
        flex items-center justify-center">
        <div class="w-2 h-2 rounded-full bg-white"></div>
      </div>
      <div class="absolute -inset-2 rounded-full bg-blue-400/20 animate-ping"></div>
    </div>`;
  return el;
}

function buildPopupHtml(pro, clientLocation) {
  const dist = clientLocation && pro.lat
    ? `<span class="text-xs text-[#C6934F] font-medium">${formatDistance(haversineKm(clientLocation.lat, clientLocation.lng, pro.lat, pro.lng))}</span>`
    : "";
  return `
    <div class="text-sm">
      <div class="font-semibold text-neutral-900 mb-0.5">${pro.full_name}</div>
      <div class="text-neutral-500 text-xs mb-1">${(pro.specialties ?? []).join(", ")}</div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-amber-500">★ ${pro.rating ?? "–"}</span>
        ${dist}
      </div>
    </div>`;
}

/**
 * Approximate GeoJSON circle polygon for MapLibre radius circles.
 * Uses 64 points around the circumference.
 */
function createCircleFeature(centerLng, centerLat, radiusKm, points = 64) {
  const coords = [];
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * 2 * Math.PI;
    const dLat  = (radiusKm / 6371) * (180 / Math.PI);
    const dLng  = dLat / Math.cos(centerLat * Math.PI / 180);
    coords.push([
      centerLng + dLng * Math.sin(angle),
      centerLat + dLat * Math.cos(angle),
    ]);
  }
  return { type: "Feature", geometry: { type: "Polygon", coordinates: [coords] } };
}