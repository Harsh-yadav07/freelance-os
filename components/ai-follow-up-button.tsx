"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Client } from "@/lib/dashboard-types";

type AiFollowUpButtonProps = {
  client?: Client | null;
};

type ToneStyle = "Professional" | "Friendly" | "Casual" | "Confident";

const toneOptions: ToneStyle[] = ["Professional", "Friendly", "Casual", "Confident"];

function formatDaysAgo(dateIso: string) {
  const date = new Date(dateIso + "T12:00:00");
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

function mapUrgency(daysSinceLastContact: number | null) {
  if (daysSinceLastContact === null) return "moderate";
  if (daysSinceLastContact >= 18) return "high";
  if (daysSinceLastContact >= 10) return "medium";
  return "low";
}

function mapRelationshipTone(status: Client["status"]) {
  switch (status) {
    case "active":
      return "a trusted ongoing partner";
    case "paused":
      return "a thoughtful client waiting for the next step";
    case "prospect":
      return "a promising new opportunity";
    case "completed":
      return "a past client with positive history";
    default:
      return "a valued client";
  }
}

function humanRelativeDate(dateIso: string) {
  const date = new Date(dateIso + "T12:00:00");
  if (Number.isNaN(date.getTime())) return "Unknown";
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  return `${diff} days ago`;
}

export function AiFollowUpButton({ client }: AiFollowUpButtonProps) {
  const clientName = client?.name?.trim() || "Client";
  const clientProject = client?.project?.trim() || "Project";
  const clientLastContact = client?.lastContact?.trim() || "";
  const clientProjectStatus = client?.status ?? "active";
  const hasClient = Boolean(client && client.name && client.project);

  const daysSinceLastContact = useMemo(
    () => formatDaysAgo(clientLastContact),
    [clientLastContact],
  );

  const urgencyLevel = useMemo(
    () => mapUrgency(daysSinceLastContact),
    [daysSinceLastContact],
  );

  const relationshipTone = useMemo(
    () => mapRelationshipTone(clientProjectStatus),
    [clientProjectStatus],
  );

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [tone, setTone] = useState<ToneStyle>("Professional");

  const fetchSuggestion = useCallback(async () => {
    if (!hasClient) {
      setError("Client data is unavailable.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuggestion(null);
    setCopied(false);

    try {
      const res = await fetch("/api/follow-up-suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          projectName: clientProject,
          projectStatus: clientProjectStatus,
          urgencyLevel,
          daysSinceLastContact,
          relationshipTone,
          toneStyle: tone,
          lastContact: clientLastContact,
        }),
      });

      const data = (await res.json()) as {
        suggestion?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      const text = data.suggestion?.trim() ?? null;
      if (!text) {
        setError("No suggestion was returned from the model.");
        return;
      }

      setSuggestion(text);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [clientName, clientProject, clientProjectStatus, urgencyLevel, daysSinceLastContact, relationshipTone, tone, clientLastContact, hasClient]);


  function handleOpen() {
    if (!hasClient) return;
    setOpen(true);
    setError(null);
    setCopied(false);
    void fetchSuggestion();
  }

  function handleClose() {
    setOpen(false);
    setError(null);
    setSuggestion(null);
    setCopied(false);
  }

  async function handleCopy() {
    const text = suggestion;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!hasClient) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-zinc-950/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-200 transition hover:border-violet-400/60 hover:bg-zinc-900"
        title="Draft a follow-up"
      >
        <IconSparkles />
        <span>Draft follow-up</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-suggestion-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleClose}
            aria-label="Close dialog"
          />

            <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/10 bg-zinc-950 shadow-[0_24px_90px_rgba(15,23,42,0.28)]">
            <div className="bg-[#0f172b]/90 px-6 py-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-violet-300 ring-1 ring-violet-500/20">
                    Follow-up draft
                  </div>
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-400">
                      Client
                    </p>
                    <h3 id="ai-suggestion-title" className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
                      {clientName}
                    </h3>
                    <p className="text-sm text-zinc-400">{clientProject}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-2xl border border-white/10 bg-zinc-900/70 p-3 text-zinc-400 transition hover:border-violet-400/40 hover:text-white"
                  aria-label="Close"
                >
                  <IconClose />
                </button>
              </div>
            </div>

            <div className="border-b border-zinc-800/90 px-6 py-4 sm:px-8">
              <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                <div className="space-y-1">
                  <label htmlFor="tone-style" className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                    Tone style
                  </label>
                  <select
                    id="tone-style"
                    value={tone}
                    onChange={(event) => setTone(event.target.value as ToneStyle)}
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-white outline-none ring-1 ring-white/5 transition focus:border-violet-400 focus:ring-violet-500/20"
                  >
                    {toneOptions.map((option) => (
                      <option key={option} value={option} className="bg-zinc-950 text-white">
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                    Project status
                  </p>
                  <p className="rounded-2xl bg-white/5 px-3 py-3 text-sm text-zinc-200 ring-1 ring-white/5">
                    {clientProjectStatus}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl bg-zinc-900/80 px-4 py-3 text-xs uppercase tracking-[0.18em] text-zinc-400 ring-1 ring-white/5">
                  Urgency
                  <p className="mt-2 text-sm font-semibold text-white">{urgencyLevel}</p>
                </div>
                <div className="rounded-3xl bg-zinc-900/80 px-4 py-3 text-xs uppercase tracking-[0.18em] text-zinc-400 ring-1 ring-white/5">
                  Last contact
                  <p className="mt-2 text-sm font-semibold text-white">
                    {humanRelativeDate(clientLastContact)}
                  </p>
                </div>
                <div className="rounded-3xl bg-zinc-900/80 px-4 py-3 text-xs uppercase tracking-[0.18em] text-zinc-400 ring-1 ring-white/5">
                  Relationship
                  <p className="mt-2 text-sm font-semibold text-white">{relationshipTone}</p>
                </div>
              </div>
            </div>

            <div className="max-h-[min(55vh,38rem)] overflow-y-auto px-6 py-5 sm:px-8">
              {loading && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm text-zinc-400">
                    <div className="h-3.5 w-3.5 animate-pulse rounded-full bg-violet-400/80" />
                    Drafting a message from current client context...
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 w-full animate-pulse rounded-full bg-white/5" />
                    <div className="h-4 w-[92%] animate-pulse rounded-full bg-white/5" />
                    <div className="h-4 w-[84%] animate-pulse rounded-full bg-white/5" />
                    <div className="h-4 w-[96%] animate-pulse rounded-full bg-white/5" />
                  </div>
                </div>
              )}

              {!loading && error && (
                <div className="space-y-4 rounded-3xl bg-rose-500/10 p-4 text-sm text-rose-100 ring-1 ring-rose-500/20">
                  <p className="font-semibold text-rose-200">Unable to prepare the message.</p>
                  <p>{error}</p>
                </div>
              )}

              {!loading && !error && suggestion && (
                <div className="rounded-[32px] border border-violet-500/10 bg-zinc-950/90 p-5 text-sm leading-7 text-zinc-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-violet-300/90">Ready to send</p>
                      <p className="mt-1 text-sm text-zinc-400">{tone} tone · {clientProjectStatus} project</p>
                    </div>
                    </div>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-100">
                    {suggestion}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-zinc-800/90 bg-zinc-950/90 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-2xl border border-zinc-700/80 bg-zinc-950 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-violet-400/40 hover:text-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void fetchSuggestion()}
                  disabled={loading}
                  className="rounded-2xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {suggestion && !loading ? "Refresh draft" : "Draft message"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy()}
                disabled={!suggestion || loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copied ? "Copied to clipboard" : "Copy to clipboard"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function IconSparkles() {
  return (
    <svg
      className="h-3.5 w-3.5"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
      />
    </svg>
  );
}

function IconClose() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}
