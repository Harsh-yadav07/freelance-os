"use client";

import { useState } from "react";
import type { Client, ClientStatus } from "@/lib/dashboard-types";

export type CreateClientModalProps = {
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (client: Omit<Client, "id">) => Promise<void>;
};

const statusOptions: { value: ClientStatus; label: string }[] = [
  { value: "prospect", label: "Prospect" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
];

export function CreateClientModal({
  isOpen,
  isLoading,
  onClose,
  onSubmit,
}: CreateClientModalProps) {
  const [name, setName] = useState("");
  const [project, setProject] = useState("");
  const [status, setStatus] = useState<ClientStatus>("prospect");
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Client name is required.");
      return;
    }

    if (!project.trim()) {
      setError("Project name is required.");
      return;
    }

    try {
      await onSubmit({
        name: name.trim(),
        project: project.trim(),
        status,
        lastContact: today,
        followUp: today,
      });
      setName("");
      setProject("");
      setStatus("prospect");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save the client.");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-300 rounded-[32px] border border-white/10 bg-[#07101c]/95 p-6 shadow-[0_28px_72px_rgba(0,0,0,0.28)] ring-1 ring-white/10">
          <div className="flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/90">Create client</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Add a client, assign a project, and keep every conversation organized.</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 bg-zinc-900/80 px-4 py-2 text-sm text-zinc-300 transition hover:border-cyan-400/30 hover:text-white"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-[1fr_1fr]">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-zinc-300">
                Client name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme Corporation"
                disabled={isLoading}
                className="form-input"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="project" className="text-sm font-medium text-zinc-300">
                Project name
              </label>
              <input
                id="project"
                type="text"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                placeholder="Website redesign"
                disabled={isLoading}
                className="form-input"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <label htmlFor="status" className="text-sm font-medium text-zinc-300">
                Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus)}
                disabled={isLoading}
                className="form-select"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="sm:col-span-2 rounded-[24px] border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            )}

            <div className="sm:col-span-2 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="btn-ghost rounded-[24px] px-5 py-3 text-sm font-medium text-zinc-300 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary rounded-[24px] px-5 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
              >
                {isLoading ? "Saving…" : "Save client"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
