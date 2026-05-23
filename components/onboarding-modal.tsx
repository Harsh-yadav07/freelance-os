"use client";

import { useEffect, useMemo, useState } from "react";
import type { OnboardingProfileInput } from "@/lib/dashboard-types";

type OnboardingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (profile: OnboardingProfileInput) => Promise<void>;
  isSaving: boolean;
};

const steps = [
  "Are you a beginner freelancer?",
  "What service do you offer?",
  "What is your biggest struggle right now?",
  "How many clients do you currently have?",
] as const;

export function OnboardingModal({
  isOpen,
  onClose,
  onSubmit,
  isSaving,
}: OnboardingModalProps) {
  const [step, setStep] = useState(0);
  const [isBeginner, setIsBeginner] = useState<boolean | null>(null);
  const [service, setService] = useState("");
  const [biggestStruggle, setBiggestStruggle] = useState("");
  const [clientCount, setClientCount] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      setIsBeginner(null);
      setService("");
      setBiggestStruggle("");
      setClientCount("");
      setError(null);
    }
  }, [isOpen]);

  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);

  const canAdvance = useMemo(() => {
    if (step === 0) return isBeginner !== null;
    if (step === 1) return service.trim().length > 0;
    if (step === 2) return biggestStruggle.trim().length > 0;
    if (step === 3) return clientCount.trim().length > 0 && !Number.isNaN(Number(clientCount));
    return false;
  }, [step, isBeginner, service, biggestStruggle, clientCount]);

  const handleBack = () => {
    setError(null);
    setStep((current) => Math.max(0, current - 1));
  };

  const handleNext = async () => {
    setError(null);
    if (!canAdvance) {
      setError("Please answer this step before continuing.");
      return;
    }

    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    if (!isBeginner || service.trim().length === 0 || biggestStruggle.trim().length === 0) {
      setError("Please complete all fields before finishing.");
      return;
    }

    const profile: OnboardingProfileInput = {
      isBeginner: Boolean(isBeginner),
      service: service.trim(),
      biggestStruggle: biggestStruggle.trim(),
      clientCount: Number(clientCount) || 0,
    };

    try {
      await onSubmit(profile);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save onboarding profile.",
      );
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6">
      <div className="absolute inset-0 bg-zinc-950/95 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[28px] border border-zinc-800/90 bg-zinc-950 shadow-2xl shadow-emerald-500/10 ring-1 ring-white/10">
        <div className="border-b border-zinc-800/70 bg-zinc-900/80 px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400/90">
                Welcome to FreelanceOS
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Let’s personalize your workspace.
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-zinc-800/90 bg-zinc-900/80 p-2 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
              aria-label="Close onboarding"
            >
              ✕
            </button>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-zinc-800/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400/35 via-cyan-400/30 to-violet-500/30 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-zinc-400">
            Step {step + 1} of {steps.length}: {steps[step]}
          </p>
        </div>

        <div className="space-y-6 px-6 py-7 sm:px-8">
          {step === 0 && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Help us tailor FreelanceOS to your experience level.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Yes, I’m just getting started", value: true },
                  { label: "No, I’ve been freelancing for a while", value: false },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setIsBeginner(option.value)}
                    className={`rounded-3xl border px-5 py-4 text-left text-sm transition ${
                      isBeginner === option.value
                        ? "border-emerald-400/80 bg-emerald-500/10 text-white shadow-[0_0_0_1px_rgba(16,185,129,0.18)]"
                        : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <span className="block font-semibold">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Describe the main service you deliver to clients.
              </p>
              <input
                value={service}
                onChange={(event) => setService(event.target.value)}
                placeholder="Example: Brand design, web development, content writing"
                className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/95 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-500/10"
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                What challenge is costing you time, energy, or revenue?
              </p>
              <textarea
                value={biggestStruggle}
                onChange={(event) => setBiggestStruggle(event.target.value)}
                rows={4}
                placeholder="Example: finding steady clients, managing deadlines, or billing"
                className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/95 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-500/10"
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Tell us how many clients you are actively handling right now.
              </p>
              <input
                value={clientCount}
                onChange={(event) => setClientCount(event.target.value.replace(/[^0-9]/g, ""))}
                placeholder="0"
                inputMode="numeric"
                className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/95 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-500/10"
              />
            </div>
          )}

          {error && (
            <div className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-zinc-800/80 bg-zinc-950/90 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 0 || isSaving}
            className="inline-flex items-center justify-center rounded-3xl border border-zinc-800/70 bg-zinc-900/95 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-3xl border border-zinc-800/70 bg-zinc-900/95 px-4 py-3 text-sm font-medium text-zinc-400 transition hover:border-zinc-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save for later
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-3xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {step === steps.length - 1 ? (isSaving ? "Saving..." : "Finish onboarding") : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
