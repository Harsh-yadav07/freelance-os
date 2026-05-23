"use client";

import { useState } from "react";
import { useDashboard } from "@/components/dashboard-store";

export function QuickNoteCapture() {
  const { addNote } = useDashboard();
  const [text, setText] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  function handleSave() {
    if (!text.trim()) return;
    addNote(text.trim());
    setText("");
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2000);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#08101e]/92 p-6 shadow-lg ring-1 ring-white/10">
      <div className="pointer-events-none absolute inset-0 bg-black/10 opacity-40" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 space-y-2">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Quick capture</p>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Save notes in a flash.</h2>
          <p className="max-w-2xl text-sm leading-7 text-zinc-400">
            Keep your next action visible with one quick note. Use Ctrl + Enter to save instantly.
          </p>
        </div>
        {savedFlash && (
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.16)]">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Saved
          </span>
        )}
      </div>
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end">
        <label className="sr-only" htmlFor="quick-note">
          Note
        </label>
        <textarea
          id="quick-note"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={4}
          placeholder="e.g. Send Maya the revised timeline and invoice draft…"
          className="min-h-[6rem] w-full flex-1 rounded-[28px] border border-white/10 bg-[#05101c] px-5 py-4 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={!text.trim()}
          className="btn-primary inline-flex h-12 shrink-0 rounded-full px-6 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Save note
        </button>
      </div>
    </section>
  );
}
