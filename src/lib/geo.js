// ============================================================
// src/lib/geo.js
// Geo utilities: haversine distance + Moroccan neighborhood data
// ============================================================

/**
 * Haversine distance between two lat/lng points → kilometers
 * Use on the FRONTEND for display badges only.
 * All filtering/sorting must happen via PostGIS on the backend.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Format distance for display
 * < 1 km → "800 m"   |  >= 1 km → "3.2 km"
 */
export function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Check if a professional's travel radius covers a client location
 * Returns true if the pro can reach the client
 */
export function proCoversLocation(pro, clientLat, clientLng) {
  if (!pro.lat || !pro.lng || !pro.travelRadius) return false;
  const dist = haversineKm(pro.lat, pro.lng, clientLat, clientLng);
  return dist <= pro.travelRadius;
}

/**
 * Sort professionals by distance to a given location
 * Returns new array sorted ascending
 */
export function sortByDistance(professionals, lat, lng) {
  return [...professionals].sort((a, b) => {
    const da = a.lat ? haversineKm(lat, lng, a.lat, a.lng) : Infinity;
    const db = b.lat ? haversineKm(lat, lng, b.lat, b.lng) : Infinity;
    return da - db;
  });
}

/**
 * Filter professionals that are reachable from client location
 * Includes both:
 *  - Fixed-location pros whose address is within maxKm
 *  - Mobile pros whose travel radius covers the client
 */
export function filterByProximity(professionals, clientLat, clientLng, maxKm = 30) {
  return professionals.filter((pro) => {
    if (!pro.lat || !pro.lng) return true; // no location set → always show
    const dist = haversineKm(clientLat, clientLng, pro.lat, pro.lng);
    // Mobile pro: check if their radius covers the client
    if (pro.travelRadius) return dist <= pro.travelRadius;
    // Fixed pro: check if they're within maxKm of client
    return dist <= maxKm;
  });
}

// ============================================================
// Moroccan neighborhoods with pre-geocoded center coordinates
// This avoids geocoding API calls for common city/quartier combos.
// Used for the neighborhood-first UX dropdown.
// ============================================================

export const MOROCCAN_NEIGHBORHOODS = [
  // ── CASABLANCA ───────────────────────────────────────────
  { id: "casa-maarif",       label: "Maarif",             city: "Casablanca",  lat: 33.5838, lng: -7.6356 },
  { id: "casa-anfa",         label: "Anfa",               city: "Casablanca",  lat: 33.5991, lng: -7.6534 },
  { id: "casa-racine",       label: "Racine",             city: "Casablanca",  lat: 33.5921, lng: -7.6512 },
  { id: "casa-gauthier",     label: "Gauthier",           city: "Casablanca",  lat: 33.5972, lng: -7.6387 },
  { id: "casa-casanearshore",label: "CasaNearshore",      city: "Casablanca",  lat: 33.5887, lng: -7.5634 },
  { id: "casa-ain-sebaa",    label: "Ain Sebaâ",          city: "Casablanca",  lat: 33.6078, lng: -7.5437 },
  { id: "casa-sidi-maarouf", label: "Sidi Maârouf",      city: "Casablanca",  lat: 33.5390, lng: -7.6604 },
  { id: "casa-hay-hassani",  label: "Hay Hassani",        city: "Casablanca",  lat: 33.5566, lng: -7.7005 },
  { id: "casa-bernoussi",    label: "Bernoussi",          city: "Casablanca",  lat: 33.6118, lng: -7.5350 },
  { id: "casa-bouskoura",    label: "Bouskoura",          city: "Casablanca",  lat: 33.4623, lng: -7.6491 },
  { id: "casa-centre",       label: "Centre-Ville",       city: "Casablanca",  lat: 33.5950, lng: -7.6187 },
  { id: "casa-ain-diab",     label: "Aïn Diab",           city: "Casablanca",  lat: 33.6013, lng: -7.6762 },
  // ── RABAT ────────────────────────────────────────────────
  { id: "rabat-agdal",       label: "Agdal",              city: "Rabat",       lat: 33.9877, lng: -6.8508 },
  { id: "rabat-hay-riad",    label: "Hay Riad",           city: "Rabat",       lat: 33.9549, lng: -6.8769 },
  { id: "rabat-souissi",     label: "Souissi",            city: "Rabat",       lat: 33.9945, lng: -6.8769 },
  { id: "rabat-ocean",       label: "Océan",              city: "Rabat",       lat: 34.0108, lng: -6.8443 },
  { id: "rabat-hassan",      label: "Hassan",             city: "Rabat",       lat: 34.0209, lng: -6.8370 },
  { id: "rabat-centre",      label: "Centre-Ville",       city: "Rabat",       lat: 34.0209, lng: -6.8304 },
  // ── MARRAKECH ────────────────────────────────────────────
  { id: "marr-gueliz",       label: "Guéliz",             city: "Marrakech",   lat: 31.6295, lng: -8.0097 },
  { id: "marr-hivernage",    label: "Hivernage",          city: "Marrakech",   lat: 31.6233, lng: -8.0049 },
  { id: "marr-medina",       label: "Médina",             city: "Marrakech",   lat: 31.6295, lng: -7.9892 },
  { id: "marr-palmeraie",    label: "Palmeraie",          city: "Marrakech",   lat: 31.6650, lng: -7.9640 },
  { id: "marr-targa",        label: "Targa",              city: "Marrakech",   lat: 31.6548, lng: -8.0416 },
  // ── TANGER ───────────────────────────────────────────────
  { id: "tanger-centre",     label: "Centre",             city: "Tanger",      lat: 35.7673, lng: -5.7995 },
  { id: "tanger-malabata",   label: "Malabata",           city: "Tanger",      lat: 35.7908, lng: -5.7760 },
  // ── FÈS ──────────────────────────────────────────────────
  { id: "fes-centre",        label: "Centre-Ville",       city: "Fès",         lat: 34.0331, lng: -4.9998 },
  { id: "fes-medina",        label: "Médina",             city: "Fès",         lat: 34.0614, lng: -4.9736 },
  // ── AGADIR ───────────────────────────────────────────────
  { id: "agadir-centre",     label: "Centre",             city: "Agadir",      lat: 30.4202, lng: -9.5982 },
  { id: "agadir-talborjt",   label: "Talborjt",           city: "Agadir",      lat: 30.4265, lng: -9.5985 },
];

// Grouped by city for the UI dropdown
export const NEIGHBORHOODS_BY_CITY = MOROCCAN_NEIGHBORHOODS.reduce((acc, n) => {
  if (!acc[n.city]) acc[n.city] = [];
  acc[n.city].push(n);
  return acc;
}, {});

/** Find a pre-geocoded neighborhood by its id */
export function getNeighborhoodById(id) {
  return MOROCCAN_NEIGHBORHOODS.find((n) => n.id === id) ?? null;
}

/** Find neighborhoods matching a search string (for quick local filtering) */
export function searchNeighborhoods(query) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return MOROCCAN_NEIGHBORHOODS.filter(
    (n) =>
      n.label.toLowerCase().includes(q) ||
      n.city.toLowerCase().includes(q)
  ).slice(0, 8);
}

// City center fallback coordinates
export const CITY_CENTERS = {
  Casablanca: { lat: 33.5731, lng: -7.5898 },
  Rabat:      { lat: 34.0209, lng: -6.8416 },
  Marrakech:  { lat: 31.6295, lng: -7.9811 },
  Fès:        { lat: 34.0331, lng: -5.0003 },
  Tanger:     { lat: 35.7592, lng: -5.8340 },
  Agadir:     { lat: 30.4278, lng: -9.5981 },
  Meknès:     { lat: 33.8935, lng: -5.5473 },
  Oujda:      { lat: 34.6813, lng: -1.9086 },
};

export function getCityCenter(cityName) {
  return CITY_CENTERS[cityName] ?? { lat: 33.9716, lng: -6.8498 }; // Morocco center
}