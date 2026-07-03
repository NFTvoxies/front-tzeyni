"use client";

// ============================================================
// src/components/location/LocationSearchInput.jsx
//
// Reusable address/location input with:
//  - Google Places autocomplete dropdown
//  - Curated Moroccan neighborhood suggestions
//  - "Use my location" GPS button
//  - Calls onLocationSelect({ lat, lng, label }) when done
// ============================================================

import { useRef, useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";
import { useGeolocation } from "@/hooks/useLocationHooks";

/**
 * Props:
 *   placeholder    string
 *   onLocationSelect  ({ lat, lng, label }) => void
 *   defaultValue   string   — pre-filled text
 *   showGpsButton  boolean  — show "Use my location" button (default true)
 *   className      string   — extra classes on the wrapper
 *   inputClassName string   — extra classes on the input
 */
export default function LocationSearchInput({
  placeholder     = "Ville ou quartier...",
  onLocationSelect,
  defaultValue    = "",
  showGpsButton   = true,
  className       = "",
  inputClassName  = "",
}) {
  const [open, setOpen]     = useState(false);
  const wrapperRef          = useRef(null);

  const {
    query, setQuery, suggestions, loading: autoLoading, selectSuggestion, clear,
  } = useAddressAutocomplete();

  const {
    coords: gpsCoords, loading: gpsLoading, error: gpsError, getLocation,
  } = useGeolocation();

  // Pre-fill on mount
  useEffect(() => {
    if (defaultValue) setQuery(defaultValue);
  }, [defaultValue, setQuery]);

  // When GPS resolves → reverse-geocode and surface to parent
  useEffect(() => {
    if (!gpsCoords) return;
    (async () => {
      try {
        const res  = await fetch(`/api/maps/geocode?latlng=${gpsCoords.lat},${gpsCoords.lng}`);
        const data = await res.json();
        const label = data.results?.[0]?.formattedAddress ?? `${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lng.toFixed(4)}`;
        setQuery(label);
        onLocationSelect?.({ lat: gpsCoords.lat, lng: gpsCoords.lng, label });
      } catch {
        setQuery(`${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lng.toFixed(4)}`);
        onLocationSelect?.({ ...gpsCoords, label: "" });
      }
    })();
  }, [gpsCoords, onLocationSelect, setQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function onClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const hasSuggestions = suggestions.length > 0 && open;

  async function handleSelect(suggestion) {
    setOpen(false);
    const resolved = await selectSuggestion(suggestion);
    if (resolved) onLocationSelect?.(resolved);
  }

  function handleClear() {
    clear();
    setOpen(false);
    onLocationSelect?.(null);
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {/* ── Input ─────────────────────────────────────────── */}
      <div className="relative flex items-center">
        {/* Location pin icon */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
          {autoLoading || gpsLoading ? (
            <Icon
              icon="solar:spinner-bold"
              className="w-5 h-5 text-[#C6934F] animate-spin"
            />
          ) : (
            <Icon icon="solar:map-point-bold-duotone" className="w-5 h-5 text-[#C6934F]" />
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className={`w-full pl-10 pr-${showGpsButton ? "16" : "8"} py-3 rounded-xl
            bg-white border border-neutral-200
            focus:outline-none focus:border-[#C6934F] focus:ring-2 focus:ring-[#C6934F]/20
            text-neutral-900 placeholder:text-neutral-400 text-sm
            transition-all duration-200
            ${inputClassName}`}
          autoComplete="off"
          aria-label="Localisation"
          aria-autocomplete="list"
          aria-expanded={hasSuggestions}
        />

        {/* Clear button */}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className={`absolute top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 transition-colors
              ${showGpsButton ? "right-9" : "right-2"}`}
            aria-label="Effacer"
          >
            <Icon icon="solar:close-circle-linear" className="w-4 h-4" />
          </button>
        )}

        {/* GPS button */}
        {showGpsButton && (
          <button
            type="button"
            onClick={getLocation}
            disabled={gpsLoading}
            title={
              gpsError === "denied"
                ? "Permission de localisation refusée"
                : "Utiliser ma position"
            }
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg
              transition-all duration-200
              ${gpsError === "denied"
                ? "text-red-400 cursor-not-allowed"
                : "text-neutral-400 hover:text-[#C6934F] hover:bg-[#FFF4E6]"
              }`}
            aria-label="Utiliser ma position GPS"
          >
            <Icon
              icon={gpsLoading ? "solar:spinner-bold" : "solar:gps-bold-duotone"}
              className={`w-4 h-4 ${gpsLoading ? "animate-spin" : ""}`}
            />
          </button>
        )}
      </div>

      {/* GPS error hint */}
      {gpsError === "denied" && (
        <p className="text-xs text-red-500 mt-1 ml-1">
          Accès à la localisation refusé. Veuillez saisir votre adresse manuellement.
        </p>
      )}

      {/* ── Dropdown ──────────────────────────────────────── */}
      {hasSuggestions && (
        <ul
          role="listbox"
          className="absolute z-50 top-full left-0 right-0 mt-1.5
            bg-white border border-neutral-100 rounded-xl shadow-lg
            overflow-hidden max-h-64 overflow-y-auto"
        >
          {suggestions.map((s, i) => (
            <li key={`${s.id}-${i}`} role="option">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()} // prevent input blur before click
                onClick={() => handleSelect(s)}
                className="w-full flex items-center gap-3 px-4 py-3
                  hover:bg-[#FFF4E6] transition-colors text-left group"
              >
                {/* Icon: neighborhood vs address */}
                <div className="w-7 h-7 rounded-full bg-[#FFF4E6] group-hover:bg-white
                  flex items-center justify-center flex-shrink-0 transition-colors">
                  <Icon
                    icon={
                      s.type === "neighborhood"
                        ? "solar:buildings-2-bold-duotone"
                        : "solar:map-point-bold-duotone"
                    }
                    className="w-3.5 h-3.5 text-[#C6934F]"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate">
                    {s.mainText}
                  </p>
                  {s.secondaryText && (
                    <p className="text-xs text-neutral-500 truncate">{s.secondaryText}</p>
                  )}
                </div>

                {/* Badge for curated neighborhoods */}
                {s.type === "neighborhood" && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5
                    bg-[#C6934F]/10 text-[#C6934F] rounded-full flex-shrink-0">
                    Quartier
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}