// ============================================================
// src/hooks/useGeolocation.js
// Browser geolocation with permission handling + fallback
// ============================================================
"use client";

import { useState, useCallback } from "react";

/**
 * useGeolocation
 *
 * Returns:
 *   coords      → { lat, lng } | null
 *   loading     → boolean
 *   error       → string | null  ("denied" | "unavailable" | "timeout")
 *   getLocation → () => void  — call this on button press
 *   clear       → () => void  — reset everything
 */
export function useGeolocation() {
  const [coords,  setCoords]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const getLocation = useCallback(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setError("unavailable");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError("denied");
            break;
          case err.POSITION_UNAVAILABLE:
            setError("unavailable");
            break;
          case err.TIMEOUT:
            setError("timeout");
            break;
          default:
            setError("unavailable");
        }
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 }
    );
  }, []);

  const clear = useCallback(() => {
    setCoords(null);
    setError(null);
    setLoading(false);
  }, []);

  return { coords, loading, error, getLocation, clear };
}