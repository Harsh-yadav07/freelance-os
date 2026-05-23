"use client";

import Link from "next/link";
import { useDashboard } from "@/components/dashboard-store";
import { QuickNoteCapture } from "@/components/quick-note-capture";

export default function NotesPage() {
  const { notes, deleteNote, hydrated } = useDashboard();

  return (
    <div className="space-y-10">
      <header className="rounded-[32px] border border-white/10 bg-[#07121d]/85 p-8 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10">
        <p className="text-xs uppercase tracking-[0.3em] text-violet-300/90">Inbox</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Notes</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-400 sm:text-base">
          Everything you capture is stored here in a calm, readable feed so you can keep moving with the context you need.
        </p>
      </header>

      <QuickNoteCapture />

      {!hydrated ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-[24px] border border-white/10 bg-[#05101b]/80"
            />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-16 text-center">
          <p className="text-sm text-zinc-500">
            No notes yet.{" "}
            <Link href="/dashboard" className="text-emerald-400 hover:underline">
              Go to the dashboard
            </Link>{" "}
            and drop your first quick note.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="group flex gap-4 rounded-[28px] border border-white/10 bg-[#05111c]/90 p-5 transition hover:border-cyan-400/20 hover:bg-[#071827]/95"
            >
              <div className="min-w-0 flex-1">
                <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-200">
                  {note.content}
                </p>
                <p className="mt-3 text-xs text-zinc-500">{formatRelative(note.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteNote(note.id)}
                className="shrink-0 self-start rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-300 opacity-0 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-white group-hover:opacity-100"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatRelative(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
