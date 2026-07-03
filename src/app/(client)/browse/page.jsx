"use client";

// ============================================================
// src/app/(client)/browse/page.jsx  — UPDATED WITH LOCATION
// Full replacement. Adds:
//  - LocationSearchInput in the filter bar
//  - "Near me" GPS button
//  - Distance badges on cards
//  - Sort-by-distance when location is active
//  - Map view toggle
// ============================================================

import { useState, useMemo, lazy, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { mockProfessionals, mockCategories } from "@/lib/mockData";
import { haversineKm, formatDistance, filterByProximity, sortByDistance } from "@/lib/geo";
import LocationSearchInput from "@/app/components/location/LocationSearchInput";

// Lazy-load map (only when user switches to map view)
const ProfessionalMap = lazy(() => import("../../components/location/ProfessionalMap"));

export default function BrowseProfessionals() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [clientLocation, setClientLocation] = useState(null); // { lat, lng, label }
    const [viewMode, setViewMode] = useState("grid"); // "grid" | "map"
    const [favorites, setFavorites] = useState([]);

    const toggleFavorite = (id) =>
        setFavorites((prev) =>
            prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
        );

    const handleLocationSelect = (location) => {
        setClientLocation(location);
    };

    const filteredProfessionals = useMemo(() => {
        let results = mockProfessionals.filter((pro) => {
            const q = searchQuery.toLowerCase();
            const matchSearch =
                pro.full_name.toLowerCase().includes(q) ||
                pro.specialties.some((s) => s.toLowerCase().includes(q));
            const matchCategory =
                selectedCategory === "all" ||
                pro.specialties.some((s) => s.toLowerCase().includes(selectedCategory.toLowerCase()));
            return matchSearch && matchCategory;
        });

        // Apply proximity filter when a client location is set
        if (clientLocation) {
            results = filterByProximity(results, clientLocation.lat, clientLocation.lng, 50);
            results = sortByDistance(results, clientLocation.lat, clientLocation.lng);
        }

        return results;
    }, [searchQuery, selectedCategory, clientLocation]);

    return (
        <main className="min-h-screen bg-[--background] pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* ── Header ──────────────────────────────────────── */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-2">
                        Parcourir les Professionnels
                    </h1>
                    <p className="text-neutral-600">
                        Trouvez le professionnel de beauté parfait pour vos besoins
                    </p>
                </motion.div>

                {/* ── Filters ─────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-col gap-3 mb-8"
                >
                    {/* Row 1: Search + Category */}
                    <div className="flex flex-col md:flex-row gap-3">
                        {/* Text search */}
                        <div className="relative flex-1">
                            <Icon
                                icon="solar:magnifer-linear"
                                className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400"
                            />
                            <Input
                                placeholder="Rechercher par nom ou spécialité..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 bg-white border-neutral-200 focus:border-[#C6934F] focus:ring-[#C6934F]"
                            />
                        </div>

                        {/* Category filter */}
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                            <SelectTrigger className="w-full md:w-[200px] bg-white border-neutral-200">
                                <SelectValue placeholder="Tous les services" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous les Services</SelectItem>
                                {mockCategories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Row 2: Location input + view toggle */}
                    <div className="flex flex-col sm:flex-row gap-3 items-start">
                        {/* Location search */}
                        <div className="flex-1 w-full">
                            <LocationSearchInput
                                placeholder="Ville ou quartier..."
                                onLocationSelect={handleLocationSelect}
                                defaultValue=""
                                showGpsButton
                                inputClassName="bg-white"
                            />
                            {clientLocation && (
                                <div className="flex items-center gap-1.5 mt-1.5 ml-1">
                                    <Icon icon="solar:map-point-bold" className="w-3.5 h-3.5 text-[#C6934F]" />
                                    <span className="text-xs text-neutral-600">
                                        Résultats triés par distance depuis{" "}
                                        <strong className="text-neutral-800">{clientLocation.label}</strong>
                                    </span>
                                    <button
                                        onClick={() => setClientLocation(null)}
                                        className="ml-1 text-neutral-400 hover:text-neutral-600"
                                    >
                                        <Icon icon="solar:close-circle-linear" className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* View mode toggle: grid / map */}
                        <div className="flex bg-neutral-100 rounded-xl p-1 flex-shrink-0 self-start">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
                  ${viewMode === "grid"
                                        ? "bg-white text-neutral-900 shadow-sm"
                                        : "text-neutral-500 hover:text-neutral-700"}`}
                            >
                                <Icon icon="solar:widget-3-linear" className="w-4 h-4" />
                                Grille
                            </button>
                            <button
                                onClick={() => setViewMode("map")}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
                  ${viewMode === "map"
                                        ? "bg-white text-neutral-900 shadow-sm"
                                        : "text-neutral-500 hover:text-neutral-700"}`}
                            >
                                <Icon icon="solar:map-linear" className="w-4 h-4" />
                                Carte
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* ── Results count ────────────────────────────────── */}
                <p className="text-sm text-neutral-500 mb-5">
                    {filteredProfessionals.length} professionnel(le)
                    {filteredProfessionals.length !== 1 ? "s" : ""} trouvé
                    {filteredProfessionals.length !== 1 ? "s" : ""}
                    {clientLocation ? " à proximité" : ""}
                </p>

                {/* ── Map view ─────────────────────────────────────── */}
                <AnimatePresence>
                    {viewMode === "map" && (
                        <motion.div
                            key="map"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6"
                        >
                            <Suspense fallback={
                                <div className="h-[480px] bg-neutral-100 rounded-2xl flex items-center justify-center">
                                    <Icon icon="solar:spinner-bold" className="w-8 h-8 text-[#C6934F] animate-spin" />
                                </div>
                            }>
                                <ProfessionalMap
                                    professionals={filteredProfessionals}
                                    clientLocation={clientLocation}
                                    onProSelect={(pro) => {
                                        // Optional: scroll to the card in the grid
                                        document.getElementById(`pro-card-${pro.id}`)?.scrollIntoView({
                                            behavior: "smooth", block: "nearest",
                                        });
                                    }}
                                    className="h-[480px] rounded-2xl overflow-hidden"
                                />
                            </Suspense>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Grid view ────────────────────────────────────── */}
                {filteredProfessionals.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProfessionals.map((professional, index) => (
                            <ProfessionalCard
                                key={professional.id}
                                professional={professional}
                                clientLocation={clientLocation}
                                index={index}
                                isFavorite={favorites.includes(professional.id)}
                                onToggleFavorite={toggleFavorite}
                            />
                        ))}
                    </div>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                        <Icon icon="solar:user-search-linear" className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                            Aucun professionnel trouvé
                        </h3>
                        <p className="text-neutral-500 mb-4">
                            {clientLocation
                                ? "Aucune professionnelle dans cette zone. Élargissez votre zone de recherche."
                                : "Essayez d'ajuster vos filtres de recherche."}
                        </p>
                        {clientLocation && (
                            <Button
                                variant="outline"
                                onClick={() => setClientLocation(null)}
                                className="border-[#C6934F] text-[#C6934F] hover:bg-[#FFF4E6]"
                            >
                                Voir toutes les professionnelles
                            </Button>
                        )}
                    </motion.div>
                )}
            </div>
        </main>
    );
}

// ── Professional card with distance badge ──────────────────────

function ProfessionalCard({ professional: pro, clientLocation, index, isFavorite, onToggleFavorite }) {
    const distance = clientLocation && pro.lat
        ? haversineKm(clientLocation.lat, clientLocation.lng, pro.lat, pro.lng)
        : null;

    return (
        <motion.div
            id={`pro-card-${pro.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + index * 0.04 }}
        >
            <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-neutral-100 group">
                {/* Image */}
                <div className="relative aspect-square overflow-hidden">
                    <Image
                        src={pro.avatar}
                        alt={pro.full_name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Favorite */}
                    <button
                        onClick={() => onToggleFavorite(pro.id)}
                        className="absolute top-3 right-3 h-10 w-10 rounded-full bg-white/80 backdrop-blur
              flex items-center justify-center hover:bg-white transition-colors z-10"
                    >
                        <Icon
                            icon={isFavorite ? "solar:heart-bold" : "solar:heart-linear"}
                            className={`h-5 w-5 ${isFavorite ? "text-red-500" : "text-neutral-600"}`}
                        />
                    </button>

                    {/* Verified badge */}
                    {pro.isVerified && (
                        <Badge className="absolute top-3 left-3 bg-[#C6934F] hover:bg-[#C6934F] text-white border-none">
                            <Icon icon="solar:verified-check-bold" className="h-3 w-3 mr-1" />
                            Vérifiée
                        </Badge>
                    )}

                    {/* Distance badge (bottom-right) */}
                    {distance !== null && (
                        <div className="absolute bottom-3 right-3 flex items-center gap-1
              bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1
              text-xs font-semibold text-neutral-700 shadow-sm z-10">
                            <Icon icon="solar:routing-2-bold-duotone" className="w-3 h-3 text-[#C6934F]" />
                            {formatDistance(distance)}
                        </div>
                    )}
                </div>

                <CardContent className="p-5">
                    {/* Name + specialties */}
                    <div className="mb-3">
                        <h3 className="font-semibold text-lg text-neutral-900 mb-1">{pro.full_name}</h3>
                        <p className="text-sm text-[#C6934F]">{pro.specialties.join(", ")}</p>
                    </div>

                    {/* Rating + distance */}
                    <div className="flex items-center gap-4 mb-4 text-sm">
                        <div className="flex items-center gap-1">
                            <Icon icon="solar:star-bold" className="h-4 w-4 text-amber-400" />
                            <span className="font-medium text-neutral-900">{pro.rating}</span>
                            <span className="text-neutral-500">({pro.reviews})</span>
                        </div>
                        {distance === null && (
                            <div className="flex items-center gap-1 text-neutral-500">
                                <Icon icon="solar:map-point-linear" className="h-4 w-4" />
                                <span>{pro.city}</span>
                            </div>
                        )}
                        {pro.travelRadius && (
                            <div className="flex items-center gap-1 text-neutral-500">
                                <Icon icon="solar:routing-2-linear" className="h-4 w-4" />
                                <span>± {pro.travelRadius} km</span>
                            </div>
                        )}
                    </div>

                    {/* Price + CTA */}
                    <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                        <div>
                            <span className="text-sm text-neutral-500">À partir de</span>
                            <p className="font-semibold text-lg text-neutral-900">{pro.minPrice} MAD</p>
                        </div>
                        <Link href={`/professional/${pro.id}`}>
                            <Button className="bg-[#C6934F] hover:bg-[#B8854A] text-white">
                                Voir Profil
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}