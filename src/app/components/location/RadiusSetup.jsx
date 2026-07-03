"use client";

// ============================================================
// src/components/location/RadiusSetup.jsx
//
// Used in the professional profile page.
// Lets a pro set their home address + travel radius.
// Shows a live map preview of their coverage area.
// ============================================================

import { useState, useCallback, lazy, Suspense } from "react";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import LocationSearchInput from "./LocationSearchInput";

const ProfessionalMap = lazy(() => import("./ProfessionalMap"));

const RADIUS_OPTIONS = [
  { value: 5,  label: "5 km",  desc: "Quartier proche" },
  { value: 10, label: "10 km", desc: "Ville proche" },
  { value: 15, label: "15 km", desc: "Zone étendue" },
  { value: 20, label: "20 km", desc: "Grande ville" },
  { value: 30, label: "30 km", desc: "Région" },
  { value: 50, label: "50 km", desc: "Très étendu" },
];

/**
 * Props:
 *   initialAddress     string
 *   initialLat         number | null
 *   initialLng         number | null
 *   initialRadius      number (km, default 15)
 *   onSave({ address, lat, lng, travelRadius })  → called when "Enregistrer" is pressed
 *   disabled           boolean
 */
export default function RadiusSetup({
  initialAddress = "",
  initialLat     = null,
  initialLng     = null,
  initialRadius  = 15,
  onSave,
  disabled       = false,
}) {
  const [address,  setAddress]  = useState(initialAddress);
  const [lat,      setLat]      = useState(initialLat);
  const [lng,      setLng]      = useState(initialLng);
  const [radius,   setRadius]   = useState(initialRadius);
  const [showMap,  setShowMap]  = useState(false);
  const [saving,   setSaving]   = useState(false);

  const handleLocationSelect = useCallback((location) => {
    if (!location) {
      setAddress("");
      setLat(null);
      setLng(null);
      return;
    }
    setAddress(location.label);
    setLat(location.lat);
    setLng(location.lng);
    setShowMap(true); // auto-reveal map when address is selected
  }, []);

  async function handleSave() {
    if (!lat || !lng) {
      toast.error("Veuillez sélectionner une adresse valide");
      return;
    }
    setSaving(true);
    try {
      await onSave?.({ address, lat, lng, travelRadius: radius });
      toast.success("Zone de déplacement enregistrée ✓");
    } catch {
      toast.error("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  }

  // Mock professional object for the map preview
  const mockPro = lat && lng
    ? [{ id: "preview", lat, lng, travelRadius: radius, full_name: "Votre zone", specialties: [], avatar: null, rating: null }]
    : [];

  return (
    <div className="space-y-6">
      {/* ── Address input ──────────────────────────────────── */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700 flex items-center gap-2">
          <Icon icon="solar:home-2-bold-duotone" className="w-4 h-4 text-[#C6934F]" />
          Votre adresse principale
        </label>
        <LocationSearchInput
          placeholder="Entrez votre adresse ou quartier..."
          defaultValue={initialAddress}
          onLocationSelect={handleLocationSelect}
          disabled={disabled}
        />
        {lat && lng && (
          <p className="text-xs text-neutral-400 ml-1 flex items-center gap-1">
            <Icon icon="solar:check-circle-bold" className="w-3 h-3 text-emerald-500" />
            Coordonnées enregistrées ({lat.toFixed(4)}, {lng.toFixed(4)})
          </p>
        )}
      </div>

      {/* ── Radius picker ──────────────────────────────────── */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-neutral-700 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Icon icon="solar:routing-2-bold-duotone" className="w-4 h-4 text-[#C6934F]" />
            Rayon de déplacement
          </span>
          <span className="text-[#C6934F] font-bold text-base">{radius} km</span>
        </label>

        {/* Radio chip grid */}
        <div className="grid grid-cols-3 gap-2">
          {RADIUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRadius(opt.value)}
              disabled={disabled}
              className={`flex flex-col items-center py-2.5 px-2 rounded-xl border-2 transition-all duration-200
                text-sm font-medium cursor-pointer
                ${radius === opt.value
                  ? "border-[#C6934F] bg-[#FFF4E6] text-[#C6934F]"
                  : "border-neutral-200 bg-white text-neutral-600 hover:border-[#C6934F]/40"
                }
                ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <span className="font-bold">{opt.label}</span>
              <span className="text-[10px] mt-0.5 opacity-70">{opt.desc}</span>
            </button>
          ))}
        </div>

        {/* Explanation */}
        <p className="text-xs text-neutral-500 flex items-start gap-1.5 bg-neutral-50 p-3 rounded-lg">
          <Icon icon="solar:info-circle-linear" className="w-4 h-4 text-neutral-400 flex-shrink-0 mt-0.5" />
          Les clientes situées dans un rayon de <strong>{radius} km</strong> autour de votre adresse
          pourront vous trouver et vous contacter.
        </p>
      </div>

      {/* ── Map preview toggle ─────────────────────────────── */}
      {lat && lng && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="flex items-center gap-2 text-sm font-medium text-[#C6934F] hover:text-[#B8854A] transition-colors"
          >
            <Icon
              icon={showMap ? "solar:eye-closed-linear" : "solar:eye-linear"}
              className="w-4 h-4"
            />
            {showMap ? "Masquer" : "Voir"} la zone de couverture sur la carte
          </button>

          {showMap && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Suspense
                fallback={
                  <div className="h-56 bg-neutral-100 rounded-xl flex items-center justify-center">
                    <Icon icon="solar:spinner-bold" className="w-6 h-6 text-[#C6934F] animate-spin" />
                  </div>
                }
              >
                <ProfessionalMap
                  professionals={mockPro}
                  showRadiusCircles
                  zoom={12}
                  className="h-56 rounded-xl overflow-hidden border border-neutral-100"
                />
              </Suspense>
              <p className="text-xs text-neutral-400 text-center mt-1.5">
                La zone en orange représente votre rayon de déplacement.
              </p>
            </motion.div>
          )}
        </div>
      )}

      {/* ── Save button ────────────────────────────────────── */}
      {onSave && (
        <button
          type="button"
          onClick={handleSave}
          disabled={disabled || saving || !lat || !lng}
          className="w-full py-3 bg-[#C6934F] hover:bg-[#B8854A] text-white
            rounded-xl font-semibold transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
        >
          {saving ? (
            <>
              <Icon icon="solar:spinner-bold" className="w-4 h-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            <>
              <Icon icon="solar:check-circle-bold" className="w-4 h-4" />
              Enregistrer ma zone de déplacement
            </>
          )}
        </button>
      )}
    </div>
  );
}