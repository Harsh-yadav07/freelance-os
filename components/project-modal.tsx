"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ProjectInput, ProjectStatus } from "@/lib/dashboard-types";

const statusOptions: Array<{ value: ProjectStatus; label: string }> = [
  { value: "planning", label: "Planning" },
  { value: "active", label: "Active" },
  { value: "review", label: "Review" },
  { value: "completed", label: "Completed" },
];

type ProjectModalProps = {
  isOpen: boolean;
  isSaving: boolean;
  initialData?: ProjectInput | null;
  onClose: () => void;
  onSubmit: (project: ProjectInput) => Promise<void>;
};

export function ProjectModal({
  isOpen,
  isSaving,
  initialData,
  onClose,
  onSubmit,
}: ProjectModalProps) {
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("planning");
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialData?.name ?? "");
    setClientName(initialData?.clientName ?? "");
    setStatus(initialData?.status ?? "planning");
    setDue(initialData?.due ?? new Date().toISOString().slice(0, 10));
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedClient = clientName.trim();

    if (!trimmedName || !trimmedClient || !due) {
      setError("Please complete every field before saving.");
      return;
    }

    try {
      setError(null);
      await onSubmit({
        name: trimmedName,
        clientName: trimmedClient,
        status,
        due,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save the project. Please try again.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-[32px] border border-white/10 bg-[#07101c]/95 shadow-[0_28px_72px_rgba(0,0,0,0.28)] ring-1 ring-white/10">
        <div className="border-b border-white/10 px-6 py-5 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/90">Project details</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">
              {initialData ? "Edit project" : "New project"}
            </h2>
          </div>
          <button
            type="button"
            className="btn-ghost mt-4 rounded-full px-4 py-2 text-sm text-zinc-300 transition hover:text-white sm:mt-0"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <form className="space-y-5 px-6 py-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300" htmlFor="project-name">
              Project name
            </label>
            <input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="form-input"
              placeholder="Brand refresh, landing page, etc."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300" htmlFor="client-name">
                Client name
              </label>
              <input
                id="client-name"
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
                className="form-input"
                placeholder="Client or company"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300" htmlFor="project-status">
                Status
              </label>
              <select
                id="project-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                className="form-select"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300" htmlFor="project-due">
              Due date
            </label>
            <input
              id="project-due"
              type="date"
              value={due}
              onChange={(event) => setDue(event.target.value)}
              className="w-full rounded-[24px] border border-white/10 bg-[#06131f]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/15"
            />
          </div>

          {error ? (
            <p className="rounded-[24px] bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-ghost rounded-[24px] px-5 py-3 text-sm font-medium text-zinc-300 disabled:opacity-50"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary rounded-[24px] px-5 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
            >
              {isSaving ? "Saving…" : initialData ? "Update project" : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
