"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm, Controller } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "@iconify/react";
import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProAccount } from "@/lib/api";

const STEPS = [
  { id: 1, label: "Salon", icon: "solar:store-2-bold-duotone" },
  { id: 2, label: "Localisation", icon: "solar:map-point-bold-duotone" },
  { id: 3, label: "Horaires", icon: "solar:clock-circle-bold-duotone" },
];

const SERVICE_LOCATION_OPTIONS = [
  {
    value: "home",
    label: "À domicile",
    description: "Vous vous déplacez chez vos clients",
    icon: "solar:home-2-bold-duotone",
  },
  {
    value: "boutique",
    label: "En boutique",
    description: "Les clients viennent à votre boutique",
    icon: "solar:store-2-bold-duotone",
  },
  {
    value: "both",
    label: "Les deux",
    description: "À domicile et en boutique",
    icon: "solar:route-bold-duotone",
  },
];

export default function ProOnboarding() {
  const router = useRouter();
  const { data: session, update } = useSession();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: session?.user?.email || "",
      phone_number: "",
      city: "",
      country: "Maroc",
      address: "",
      opens_at: "09:00",
      closes_at: "19:00",
      service_location: "home",
    },
  });

  const stepFields = {
    1: ["name", "email", "phone_number"],
    2: ["city", "country", "address"],
    3: ["opens_at", "closes_at", "service_location"],
  };

  const goNext = async () => {
    const valid = await trigger(stepFields[step]);
    if (valid) setStep((s) => s + 1);
  };

  const goBack = () => setStep((s) => s - 1);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setError("");
    try {
      const payload = {
        ...data,
        type_account: "parent",
      };

      const result = await createProAccount(payload, session?.user?.accessToken);

      const newProAccountId = result?.data?.id ?? result?.id ?? null;

      await update({ proAccountId: newProAccountId });

      router.push("/pro/dashboard");
    } catch (err) {
      setError(err.message || "Une erreur est survenue. Veuillez réessayer.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-white">
        <Link href="/">
          <Image
            src="/assets/image/logo/tzeyni-new-logo.png"
            alt="Tzeyni"
            width={100}
            height={36}
            className="hover:opacity-80 transition-opacity"
          />
        </Link>
        <span className="text-sm text-neutral-400">Configuration du salon</span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              {STEPS.map((s, i) => (
                <div key={s.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        step > s.id
                          ? "bg-[#C6934F] text-white"
                          : step === s.id
                          ? "bg-[#C6934F] text-white shadow-lg shadow-[#C6934F]/30"
                          : "bg-neutral-100 text-neutral-400"
                      }`}
                    >
                      {step > s.id ? (
                        <Icon icon="solar:check-circle-bold" className="w-5 h-5" />
                      ) : (
                        <Icon icon={s.icon} className="w-5 h-5" />
                      )}
                    </div>
                    <span
                      className={`text-xs mt-1 font-medium ${
                        step >= s.id ? "text-[#C6934F]" : "text-neutral-400"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 mb-4 transition-all duration-500 ${
                        step > s.id ? "bg-[#C6934F]" : "bg-neutral-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-md p-8">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mb-6 rounded text-sm flex items-center gap-2"
                >
                  <Icon icon="solar:danger-triangle-bold" className="w-4 h-4 flex-shrink-0" />
                  <p>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={(e) => e.preventDefault()}>
              <AnimatePresence mode="wait">
                {/* Step 1 — Infos du salon */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="text-xl font-bold text-neutral-900">Informations du salon</h2>
                      <p className="text-sm text-neutral-500 mt-1">
                        Ces informations seront visibles par vos clients.
                      </p>
                    </div>

                    <Controller
                      name="name"
                      control={control}
                      rules={{ required: "Le nom du salon est requis" }}
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label>Nom du salon *</Label>
                          <Input
                            {...field}
                            placeholder="Mon Salon de Beauté"
                            className={errors.name ? "border-red-500" : ""}
                          />
                          {errors.name && (
                            <p className="text-xs text-red-500">{errors.name.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="email"
                      control={control}
                      rules={{
                        required: "L'email est requis",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Adresse email invalide",
                        },
                      }}
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label>Email du salon *</Label>
                          <Input
                            {...field}
                            type="email"
                            placeholder="contact@monsalon.ma"
                            className={errors.email ? "border-red-500" : ""}
                          />
                          {errors.email && (
                            <p className="text-xs text-red-500">{errors.email.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="phone_number"
                      control={control}
                      rules={{ required: "Le numéro de téléphone est requis" }}
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label>Téléphone *</Label>
                          <Input
                            {...field}
                            placeholder="+212 6XX XXX XXX"
                            className={errors.phone_number ? "border-red-500" : ""}
                          />
                          {errors.phone_number && (
                            <p className="text-xs text-red-500">{errors.phone_number.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </motion.div>
                )}

                {/* Step 2 — Localisation */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="text-xl font-bold text-neutral-900">Localisation</h2>
                      <p className="text-sm text-neutral-500 mt-1">
                        Où est situé votre salon ?
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Controller
                        name="city"
                        control={control}
                        rules={{ required: "La ville est requise" }}
                        render={({ field }) => (
                          <div className="space-y-1.5">
                            <Label>Ville *</Label>
                            <Input
                              {...field}
                              placeholder="Casablanca"
                              className={errors.city ? "border-red-500" : ""}
                            />
                            {errors.city && (
                              <p className="text-xs text-red-500">{errors.city.message}</p>
                            )}
                          </div>
                        )}
                      />

                      <Controller
                        name="country"
                        control={control}
                        rules={{ required: "Le pays est requis" }}
                        render={({ field }) => (
                          <div className="space-y-1.5">
                            <Label>Pays *</Label>
                            <Input
                              {...field}
                              placeholder="Maroc"
                              className={errors.country ? "border-red-500" : ""}
                            />
                            {errors.country && (
                              <p className="text-xs text-red-500">{errors.country.message}</p>
                            )}
                          </div>
                        )}
                      />
                    </div>

                    <Controller
                      name="address"
                      control={control}
                      rules={{ required: "L'adresse est requise" }}
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label>Adresse complète *</Label>
                          <Input
                            {...field}
                            placeholder="123 Rue Mohammed V, Casablanca"
                            className={errors.address ? "border-red-500" : ""}
                          />
                          {errors.address && (
                            <p className="text-xs text-red-500">{errors.address.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </motion.div>
                )}

                {/* Step 3 — Horaires & type de service */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="text-xl font-bold text-neutral-900">Horaires & services</h2>
                      <p className="text-sm text-neutral-500 mt-1">
                        Définissez vos heures d&apos;ouverture et votre type de service.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Controller
                        name="opens_at"
                        control={control}
                        rules={{ required: "L'heure d'ouverture est requise" }}
                        render={({ field }) => (
                          <div className="space-y-1.5">
                            <Label>Ouverture *</Label>
                            <Input
                              {...field}
                              type="time"
                              className={errors.opens_at ? "border-red-500" : ""}
                            />
                            {errors.opens_at && (
                              <p className="text-xs text-red-500">{errors.opens_at.message}</p>
                            )}
                          </div>
                        )}
                      />

                      <Controller
                        name="closes_at"
                        control={control}
                        rules={{ required: "L'heure de fermeture est requise" }}
                        render={({ field }) => (
                          <div className="space-y-1.5">
                            <Label>Fermeture *</Label>
                            <Input
                              {...field}
                              type="time"
                              className={errors.closes_at ? "border-red-500" : ""}
                            />
                            {errors.closes_at && (
                              <p className="text-xs text-red-500">{errors.closes_at.message}</p>
                            )}
                          </div>
                        )}
                      />
                    </div>

                    <Controller
                      name="service_location"
                      control={control}
                      rules={{ required: "Choisissez un type de service" }}
                      render={({ field }) => (
                        <div className="space-y-2">
                          <Label>Type de service *</Label>
                          <div className="grid gap-3">
                            {SERVICE_LOCATION_OPTIONS.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => field.onChange(opt.value)}
                                className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                                  field.value === opt.value
                                    ? "border-[#C6934F] bg-[#FFF4E6]"
                                    : "border-neutral-200 bg-white hover:border-neutral-300"
                                }`}
                              >
                                <div
                                  className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    field.value === opt.value
                                      ? "bg-[#C6934F] text-white"
                                      : "bg-neutral-100 text-neutral-400"
                                  }`}
                                >
                                  <Icon icon={opt.icon} className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                  <p
                                    className={`font-medium text-sm ${
                                      field.value === opt.value
                                        ? "text-[#C6934F]"
                                        : "text-neutral-700"
                                    }`}
                                  >
                                    {opt.label}
                                  </p>
                                  <p className="text-xs text-neutral-500 mt-0.5">
                                    {opt.description}
                                  </p>
                                </div>
                                {field.value === opt.value && (
                                  <Icon
                                    icon="solar:check-circle-bold"
                                    className="w-5 h-5 text-[#C6934F] flex-shrink-0"
                                  />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-neutral-100">
                {step > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={goBack}
                    className="text-neutral-600"
                  >
                    <Icon icon="solar:alt-arrow-left-linear" className="w-4 h-4 mr-1" />
                    Retour
                  </Button>
                ) : (
                  <div />
                )}

                {step < 3 ? (
                  <Button
                    type="button"
                    onClick={goNext}
                    className="bg-[#C6934F] hover:bg-[#B8854A] text-white px-6"
                  >
                    Continuer
                    <Icon icon="solar:alt-arrow-right-linear" className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    className="bg-[#C6934F] hover:bg-[#B8854A] text-white px-6 disabled:opacity-80"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Icon icon="svg-spinners:ring-resize" className="w-4 h-4" />
                        Création…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Icon icon="solar:store-2-bold-duotone" className="w-4 h-4" />
                        Créer mon salon
                      </span>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>

          <p className="text-center text-xs text-neutral-400 mt-4">
            Vous pourrez modifier ces informations depuis votre profil.
          </p>
        </div>
      </main>
    </div>
  );
}
