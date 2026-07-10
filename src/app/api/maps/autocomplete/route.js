// ============================================================
// src/app/api/maps/autocomplete/route.js
// Server-side proxy for Google Places Autocomplete API
// Restricted to Morocco. Keeps API key server-side.
// ============================================================
//
// GET /api/maps/autocomplete?input=Maarif
//
// Returns: { predictions: [{ description, placeId, mainText, secondaryText }] }
// ============================================================

import { NextResponse } from "next/server";

const GOOGLE_MAPS_KEY = process.env.GOOGLE_MAPS_API_KEY;
const BASE_URL = "https://maps.googleapis.com/maps/api/place/autocomplete/json";

export async function GET(request) {
  if (!GOOGLE_MAPS_KEY) {
    return NextResponse.json({ error: "Maps API key not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const input = searchParams.get("input")?.trim();

  if (!input || input.length < 2) {
    return NextResponse.json({ predictions: [] });
  }

  const params = new URLSearchParams({
    input,
    key:                GOOGLE_MAPS_KEY,
    language:           "fr",
    components:         "country:ma",   // restrict to Morocco
    types:              "geocode",       // addresses + neighborhoods (not just places)
    // sessiontoken should be managed per-session; omitting for simplicity
    // Add sessiontoken from client if you want to reduce cost
  });

  try {
    const res  = await fetch(`${BASE_URL}?${params}`);
    const data = await res.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      console.error("[autocomplete] Google error:", data.status);
      return NextResponse.json({ predictions: [] });
    }

    const predictions = (data.predictions ?? []).map((p) => ({
      placeId:       p.place_id,
      description:   p.description,
      mainText:      p.structured_formatting?.main_text ?? p.description,
      secondaryText: p.structured_formatting?.secondary_text ?? "",
      types:         p.types ?? [],
    }));

    return NextResponse.json({ predictions }, {
      // Short cache — autocomplete is time-sensitive but same query is identical
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (err) {
    console.error("[autocomplete] fetch error:", err);
    return NextResponse.json({ predictions: [] });
  }
}
