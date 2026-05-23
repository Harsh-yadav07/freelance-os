"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard-store";
import { ProjectModal } from "@/components/project-modal";
import type { Project, ProjectInput, ProjectStatus } from "@/lib/dashboard-types";

const statusMeta: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  planning: {
    label: "Planning",
    className: "bg-sky-500/15 text-sky-200 ring-sky-500/25",
  },
  active: {
    label: "Active",
    className: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25",
  },
  review: {
    label: "Review",
    className: "bg-violet-500/15 text-violet-200 ring-violet-500/25",
  },
  completed: {
    label: "Completed",
    className: "bg-zinc-500/20 text-zinc-300 ring-zinc-500/25",
  },
};

export default function ProjectsPage() {
  const { projects, addProject, updateProject, deleteProject, hydrated } = useDashboard();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProjectStatus>("all");
  const [sortBy, setSortBy] = useState<"due-soon" | "recently-updated" | "alphabetical" | "newest-created">(
    "due-soon",
  );

  type SortOption = {
    value: typeof sortBy;
    label: string;
  };

  const sortOptions: SortOption[] = [
    { value: "due-soon", label: "Due Soon" },
    { value: "recently-updated", label: "Recently Updated" },
    { value: "alphabetical", label: "Alphabetical A-Z" },
    { value: "newest-created", label: "Newest Created" },
  ];

  const statusFilterOptions: Array<{
    value: "all" | ProjectStatus;
    label: string;
  }> = [
    { value: "all", label: "All" },
    { value: "planning", label: "Planning" },
    { value: "active", label: "Active" },
    { value: "review", label: "Review" },
    { value: "completed", label: "Completed" },
  ];

  const projectList = useMemo(
    () => [...projects].sort((a, b) => a.due.localeCompare(b.due)),
    [projects],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<"all" | ProjectStatus, number> = {
      all: projectList.length,
      planning: 0,
      active: 0,
      review: 0,
      completed: 0,
    };

    projectList.forEach((project) => {
      counts[project.status]++;
    });

    return counts;
  }, [projectList]);

  const filteredProjects = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return projectList.filter((project) => {
      const matchesStatus =
        statusFilter === "all" || project.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        project.name.toLowerCase().includes(normalizedQuery) ||
        project.clientName.toLowerCase().includes(normalizedQuery) ||
        project.status.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [projectList, searchQuery, statusFilter]);

  const sortedProjects = useMemo(() => {
    const sorted = [...filteredProjects];

    if (sortBy === "due-soon") {
      sorted.sort((a, b) => a.due.localeCompare(b.due));
    } else if (sortBy === "recently-updated") {
      sorted.sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt || "").getTime();
        const dateB = new Date(b.updatedAt || b.createdAt || "").getTime();
        return dateB - dateA;
      });
    } else if (sortBy === "alphabetical") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "newest-created") {
      sorted.sort((a, b) => {
        const dateA = new Date(a.createdAt || "").getTime();
        const dateB = new Date(b.createdAt || "").getTime();
        return dateB - dateA;
      });
    }

    return sorted;
  }, [filteredProjects, sortBy]);

  const openNewProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const openEditProject = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingProject(null);
    setIsModalOpen(false);
  };

  const handleSaveProject = async (project: ProjectInput) => {
    setIsSaving(true);
    try {
      if (editingProject) {
        await updateProject(editingProject.id, project);
        window.dispatchEvent(
          new CustomEvent("freelanceos:toast", {
            detail: { message: "Project updated", type: "success" },
          }),
        );
      } else {
        await addProject(project);
        window.dispatchEvent(
          new CustomEvent("freelanceos:toast", {
            detail: { message: "Project created", type: "success" },
          }),
        );
      }
      closeModal();
    } catch (error) {
      window.dispatchEvent(
        new CustomEvent("freelanceos:toast", {
          detail: {
            message:
              error instanceof Error
                ? error.message
                : "Unable to save project. Try again.",
            type: "error",
          },
        }),
      );
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handleFieldUpdate = async (
    projectId: string,
    patch: Partial<ProjectInput>,
  ) => {
    try {
      await updateProject(projectId, patch);
      window.dispatchEvent(
        new CustomEvent("freelanceos:toast", {
          detail: { message: "Project saved", type: "success" },
        }),
      );
    } catch (error) {
      window.dispatchEvent(
        new CustomEvent("freelanceos:toast", {
          detail: {
            message:
              error instanceof Error
                ? error.message
                : "Unable to save project update.",
            type: "error",
          },
        }),
      );
    }
  };

  const confirmDeleteProject = async (id: string) => {
    setIsDeleting(true);
    try {
      const success = await deleteProject(id);
      if (success) {
        window.dispatchEvent(
          new CustomEvent("freelanceos:toast", {
            detail: { message: "Project deleted", type: "success" },
          }),
        );
      } else {
        window.dispatchEvent(
          new CustomEvent("freelanceos:toast", {
            detail: {
              message: "Unable to delete project. Please try again.",
              type: "error",
            },
          }),
        );
      }
    } finally {
      setDeleteTarget(null);
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-4 rounded-[32px] border border-white/10 bg-[#07121d]/85 p-8 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10 xl:flex-row xl:items-end xl:justify-between">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-300/90">Pipeline</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Projects</h1>
          <p className="max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
            Track deadlines, status, and client ownership with refined controls that keep your pipeline structured.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProject}
          className="inline-flex items-center justify-center rounded-[28px] bg-cyan-400/15 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/25"
        >
          New project
        </button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="relative">
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <input
            id="project-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search projects, clients, or status"
            className="w-full rounded-[28px] border border-white/10 bg-[#061625]/95 px-14 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <div className="hidden sm:flex flex-wrap items-center gap-2">
            {statusFilterOptions.map((status) => (
              <button
                key={status.value}
                type="button"
                onClick={() => setStatusFilter(status.value)}
                className={`rounded-3xl border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                  statusFilter === status.value
                    ? "border-emerald-400 bg-emerald-400/10 text-emerald-200 shadow-[0_0_0_1px_rgba(16,185,129,0.22)] ring-1 ring-emerald-400/20"
                    : "border-slate-800 bg-slate-950/90 text-slate-300 hover:border-slate-600 hover:shadow-[0_0_0_1px_rgba(148,163,184,0.15)]"
                }`}
              >
                {status.label}
                <motion.span
                  key={`${status.value}-count`}
                  className="ml-2 inline-flex items-center justify-center rounded-full bg-slate-800/60 px-2 py-0.5 text-xs font-mono text-slate-300"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {statusCounts[status.value]}
                </motion.span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as "all" | ProjectStatus)}
              className="block rounded-3xl border border-slate-800 bg-[#06121f]/90 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/15 sm:hidden"
            >
              {statusFilterOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label} ({statusCounts[status.value]})
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value as
                    | "due-soon"
                    | "recently-updated"
                    | "alphabetical"
                    | "newest-created",
                )
              }
              className="rounded-3xl border border-slate-800 bg-[#06121f]/90 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/15 hover:border-slate-600"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-[28px] border border-white/10 bg-[#07121d]/80 p-5 text-sm text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Showing <span className="font-semibold text-white">{sortedProjects.length}</span> of <span className="font-semibold text-white">{projectList.length}</span> projects.
        </p>
        <p className="max-w-xl text-zinc-500">
          Sorted by {sortOptions.find((opt) => opt.value === sortBy)?.label?.toLowerCase()} • Filtered by status
        </p>
      </div>

      {!hydrated ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-3xl border border-zinc-800/60 bg-zinc-900/40"
            />
          ))}
        </div>
      ) : projectList.length === 0 ? (
        <div className="rounded-[32px] border border-dashed border-white/10 bg-[#07121d]/85 p-10 text-center">
          <p className="text-lg font-semibold text-white">No projects yet</p>
          <p className="mt-2 text-sm text-zinc-400">
            Create your first project to start tracking clients and deadlines.
          </p>
          <button
            type="button"
            onClick={openNewProject}
            className="mt-6 rounded-[28px] bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Add a project
          </button>
        </div>
      ) : sortedProjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/80 p-10 text-center">
          <p className="text-lg font-semibold text-white">No matching projects</p>
          <p className="mt-2 text-sm text-slate-400">
            Try broadening your search or selecting a different status filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
            }}
            className="mt-6 rounded-3xl border border-white/10 bg-[#06121f]/95 px-5 py-3 text-sm font-semibold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/10"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {sortedProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="group flex flex-col rounded-[28px] border border-white/10 bg-[#05111c]/90 p-5 shadow-[0_40px_100px_rgba(0,0,0,0.18)] ring-1 ring-white/10 transition hover:border-cyan-400/20 hover:bg-[#071827]/95"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold leading-snug text-white">
                      {project.name}
                    </h2>
                    <p className="mt-2 text-sm text-zinc-400">
                      {project.clientName}
                    </p>
                  </div>
                  <select
                    value={project.status}
                    onChange={(e) =>
                      void handleFieldUpdate(project.id, {
                        status: e.target.value as ProjectStatus,
                      })
                    }
                    className={`shrink-0 cursor-pointer rounded-full border-0 px-2.5 py-1 text-xs font-semibold ring-1 ring-inset outline-none ${statusMeta[project.status].className}`}
                  >
                    {(Object.keys(statusMeta) as ProjectStatus[]).map((s) => (
                      <option key={s} value={s} className="bg-zinc-900">
                        {statusMeta[s].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5 flex flex-col gap-4 border-t border-zinc-800/60 pt-5 text-sm text-slate-300">
                  <label className="flex flex-col gap-2 text-xs uppercase tracking-wide text-zinc-500">
                    Due date
                    <input
                      type="date"
                      value={project.due}
                      onChange={(e) =>
                        void handleFieldUpdate(project.id, {
                          due: e.target.value,
                        })
                      }
                      className="rounded-2xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500/70"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditProject(project)}
                      className="rounded-3xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project.id)}
                      className="rounded-3xl bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/15"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      <ProjectModal
        isOpen={isModalOpen}
        isSaving={isSaving}
        initialData={
          editingProject
            ? {
                name: editingProject.name,
                clientName: editingProject.clientName,
                status: editingProject.status,
                due: editingProject.due,
              }
            : null
        }
        onClose={closeModal}
        onSubmit={handleSaveProject}
      />

      <AnimatePresence>
        {deleteTarget ? (
          <motion.div
            key="delete-confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          >
            <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-black/40">
              <h2 className="text-lg font-semibold text-white">Delete project?</h2>
              <p className="mt-2 text-sm text-slate-400">
                This action cannot be undone. The project will be removed from
                your dashboard and database.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  className="rounded-3xl border border-slate-700 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-500"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  className="rounded-3xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={() => void confirmDeleteProject(deleteTarget)}
                >
                  {isDeleting ? "Deleting..." : "Delete project"}
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
