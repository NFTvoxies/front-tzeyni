// ============================================================
// src/hooks/useAddressAutocomplete.js
// Debounced address autocomplete — calls /api/maps/autocomplete
// then resolves to lat/lng via /api/maps/geocode
// ============================================================
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { searchNeighborhoods } from "@/lib/geo";

const DEBOUNCE_MS = 300;

/**
 * useAddressAutocomplete
 *
 * @param {object} options
 * @param {boolean} options.includeNeighborhoods — prepend curated MA neighborhood results
 *
 * Returns:
 *   query         → string (controlled input value)
 *   setQuery      → (string) => void
 *   suggestions   → Suggestion[]
 *   loading       → boolean
 *   selectSuggestion → (Suggestion) => Promise<{ lat, lng, label }>
 *   clear         → () => void
 *
 * Suggestion shape:
 *   { type: "neighborhood"|"google", id, label, mainText, secondaryText, lat?, lng? }
 */
export function useAddressAutocomplete({ includeNeighborhoods = true } = {}) {
  const [query,       setQuery]       = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading,     setLoading]     = useState(false);

  const debounceRef  = useRef(null);
  const controllerRef = useRef(null);

  useEffect(() => {
    // Clear previous timer
    if (debounceRef.current) clearTimeout(debounceRef.current);
    // Abort previous in-flight request
    if (controllerRef.current) controllerRef.current.abort();

    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    debounceRef.current = setTimeout(async () => {
      controllerRef.current = new AbortController();

      try {
        // 1. Local neighborhood matches (instant, no API call)
        const localMatches = includeNeighborhoods
          ? searchNeighborhoods(query).map((n) => ({
              type:          "neighborhood",
              id:            n.id,
              label:         `${n.label}, ${n.city}`,
              mainText:      n.label,
              secondaryText: n.city,
              lat:           n.lat,
              lng:           n.lng,
            }))
          : [];

        // 2. Google Places suggestions
        const res = await fetch(
          `/api/maps/autocomplete?input=${encodeURIComponent(query.trim())}`,
          { signal: controllerRef.current.signal }
        );
        const data = await res.json();

        const googleSuggestions = (data.predictions ?? []).map((p) => ({
          type:          "google",
          id:            p.placeId,
          label:         p.description,
          mainText:      p.mainText,
          secondaryText: p.secondaryText,
          placeId:       p.placeId,
          lat:           null,
          lng:           null,
        }));

        // Merge: local first (they have coords already), then Google
        // Deduplicate by label similarity
        const merged = [
          ...localMatches,
          ...googleSuggestions.filter(
            (g) => !localMatches.some(
              (l) => l.mainText.toLowerCase() === g.mainText.toLowerCase()
            )
          ),
        ].slice(0, 8);

        setSuggestions(merged);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("[autocomplete] error:", err);
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [query, includeNeighborhoods]);

  /**
   * Resolves a suggestion to { lat, lng, label }
   * - "neighborhood" type already has coords → returns immediately
   * - "google" type → geocodes the placeId
   */
  const selectSuggestion = useCallback(async (suggestion) => {
    setQuery(suggestion.label);
    setSuggestions([]);

    if (suggestion.lat && suggestion.lng) {
      return { lat: suggestion.lat, lng: suggestion.lng, label: suggestion.label };
    }

    // Need to geocode
    try {
      const res = await fetch(
        `/api/maps/geocode?address=${encodeURIComponent(suggestion.label)}`
      );
      const data = await res.json();
      if (data.results?.[0]) {
        const { lat, lng, formattedAddress } = data.results[0];
        return { lat, lng, label: formattedAddress };
      }
    } catch (err) {
      console.error("[selectSuggestion] geocode error:", err);
    }

    return null;
  }, []);

  const clear = useCallback(() => {
    setQuery("");
    setSuggestions([]);
    setLoading(false);
  }, []);

  return { query, setQuery, suggestions, loading, selectSuggestion, clear };
}