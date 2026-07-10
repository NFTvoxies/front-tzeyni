// ============================================================
// src/app/api/maps/geocode/route.js
// Server-side proxy for Google Maps Geocoding API
// Keeps your API key out of the browser
// ============================================================
//
// GET /api/maps/geocode?address=Maarif+Casablanca
// GET /api/maps/geocode?latlng=33.5838,-7.6356   ← reverse geocoding
//
// ============================================================

import { NextResponse } from "next/server";

const GOOGLE_MAPS_KEY = process.env.GOOGLE_MAPS_API_KEY;
const BASE_URL = "https://maps.googleapis.com/maps/api/geocode/json";

export async function GET(request) {
  if (!GOOGLE_MAPS_KEY) {
    return NextResponse.json({ error: "Maps API key not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address");
  const latlng  = searchParams.get("latlng");

  if (!address && !latlng) {
    return NextResponse.json({ error: "Provide ?address= or ?latlng=" }, { status: 400 });
  }

  const params = new URLSearchParams({
    key:      GOOGLE_MAPS_KEY,
    language: "fr",
    region:   "ma",
  });

  if (address) params.set("address", address);
  if (latlng)  params.set("latlng",  latlng);

  try {
    const res  = await fetch(`${BASE_URL}?${params}`);
    const data = await res.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      console.error("[geocode] Google error:", data.status, data.error_message);
      return NextResponse.json({ error: data.status }, { status: 400 });
    }

    // Return only what the frontend needs — never forward the raw response
    // (it would contain the API key-related billing metadata)
    const results = (data.results ?? []).map((r) => ({
      placeId:      r.place_id,
      formattedAddress: r.formatted_address,
      lat: r.geometry.location.lat,
      lng: r.geometry.location.lng,
      types: r.types,
    }));

    return NextResponse.json({ results }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (err) {
    console.error("[geocode] fetch error:", err);
    return NextResponse.json({ error: "Geocoding failed" }, { status: 500 });
  }
}
