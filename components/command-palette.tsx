"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDashboard } from "@/components/dashboard-store";
import type { Client, Project } from "@/lib/dashboard-types";

type CommandItem = {
  id: string;
  label: string;
  subtitle: string;
  category: string;
  icon: React.FC<{ className?: string }>;
  action: () => void;
};

type PaletteMode = "command" | "create-note" | "create-client" | "create-project";

const IconDashboard = ({ className = "h-5 w-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25A2.25 2.25 0 018.25 10.5H6A2.25 2.25 0 013.75 8.25V6z" />
    <path d="M3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 018.25 20.25H6A2.25 2.25 0 013.75 18v-2.25z" />
    <path d="M13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6z" />
    <path d="M13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
  </svg>
);

const IconClients = ({ className = "h-5 w-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 19.128A9.38 9.38 0 0017.625 19.5a9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493" />
    <path d="M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07" />
    <path d="M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" />
    <path d="M20.25 8.625a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
  </svg>
);

const IconProjects = ({ className = "h-5 w-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.75 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75" />
    <path d="M13.5 3.75H8.25A2.25 2.25 0 006 6v12a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25V9a2.25 2.25 0 00-2.25-2.25h-5.25a1.5 1.5 0 01-1.061-.44L13.5 3.75z" />
  </svg>
);

const IconNotes = ({ className = "h-5 w-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 3.75h7.875a1.125 1.125 0 011.125 1.125v1.5" />
    <path d="M5.625 3.75H6A2.25 2.25 0 004.5 6v12a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25-2.25V11.25a9 9 0 00-9-9H8.25a2.25 2.25 0 00-2.25 2.25v-.75z" />
  </svg>
);

const IconAdd = ({ className = "h-5 w-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5.25v13.5M5.25 12h13.5" />
  </svg>
);

const IconSearch = ({ className = "h-5 w-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.5-4.5" />
  </svg>
);

function matchesQuery(text: string, query: string) {
  return text.toLowerCase().includes(query.toLowerCase());
}

export function CommandPalette() {
  const router = useRouter();
  const { clients, projects, addNote, addClient, addProject } = useDashboard();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [mode, setMode] = useState<PaletteMode>("command");
  const [noteText, setNoteText] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientProject, setClientProject] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectClient, setProjectClient] = useState("");
  const [projectDue, setProjectDue] = useState(new Date().toISOString().slice(0, 10));
  const inputRef = useRef<HTMLInputElement | null>(null);

  const staticCommands = useMemo<CommandItem[]>(() => [
    {
      id: "nav-dashboard",
      label: "Go to dashboard",
      subtitle: "Open the main workspace overview",
      category: "Navigate",
      icon: IconDashboard,
      action: () => router.push("/dashboard"),
    },
    {
      id: "nav-clients",
      label: "Open clients",
      subtitle: "View and manage your client pipeline",
      category: "Navigate",
      icon: IconClients,
      action: () => router.push("/clients"),
    },
    {
      id: "nav-projects",
      label: "Open projects",
      subtitle: "Browse your active deliverables",
      category: "Navigate",
      icon: IconProjects,
      action: () => router.push("/projects"),
    },
    {
      id: "nav-notes",
      label: "Open notes",
      subtitle: "Capture or review your quick notes",
      category: "Navigate",
      icon: IconNotes,
      action: () => router.push("/notes"),
    },
    {
      id: "create-client",
      label: "Create client",
      subtitle: "Quickly add a new client to your board",
      category: "Quick actions",
      icon: IconAdd,
      action: () => setMode("create-client"),
    },
    {
      id: "create-project",
      label: "Create project",
      subtitle: "Add a new project directly from the palette",
      category: "Quick actions",
      icon: IconAdd,
      action: () => setMode("create-project"),
    },
    {
      id: "add-note",
      label: "Add note",
      subtitle: "Capture a quick note instantly",
      category: "Quick actions",
      icon: IconAdd,
      action: () => setMode("create-note"),
    },
  ], [router]);

  const clientResults = useMemo(() => {
    if (!query.trim()) return [];
    return clients
      .filter((client) =>
        matchesQuery(client.name, query) || matchesQuery(client.project, query),
      )
      .slice(0, 5)
      .map((client) => ({
        id: `client-${client.id}`,
        label: client.name,
        subtitle: client.project,
        category: "Clients",
        icon: IconClients,
        action: () => router.push("/clients"),
      })) as CommandItem[];
  }, [clients, query, router]);

  const projectResults = useMemo(() => {
    if (!query.trim()) return [];
    return projects
      .filter((project) =>
        matchesQuery(project.name, query) || matchesQuery(project.clientName, query),
      )
      .slice(0, 5)
      .map((project) => ({
        id: `project-${project.id}`,
        label: project.name,
        subtitle: project.clientName,
        category: "Projects",
        icon: IconProjects,
        action: () => router.push("/projects"),
      })) as CommandItem[];
  }, [projects, query, router]);

  const filteredCommands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return staticCommands.filter((command) => {
      if (!normalized) return true;
      return (
        matchesQuery(command.label, normalized) ||
        matchesQuery(command.subtitle, normalized) ||
        matchesQuery(command.category, normalized)
      );
    });
  }, [query, staticCommands]);

  const visibleItems = useMemo(() => {
    if (!query.trim()) {
      return filteredCommands;
    }
    return [...filteredCommands, ...clientResults, ...projectResults];
  }, [filteredCommands, clientResults, projectResults, query]);

  const activeItem = visibleItems[activeIndex] || null;

  const resetPalette = () => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(0);
    setMode("command");
  };

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isMac = navigator.userAgent.includes("Mac");
      const modKey = isMac ? event.metaKey : event.ctrlKey;
      if (modKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen((current) => !current);
      }
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (mode !== "command") {
          setMode("command");
          return;
        }
        resetPalette();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, visibleItems.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      }
      if (event.key === "Enter" && activeItem) {
        event.preventDefault();
        activeItem.action();
        if (activeItem.id.startsWith("nav-") || activeItem.id.startsWith("client-") || activeItem.id.startsWith("project-")) {
          resetPalette();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, visibleItems, activeItem, mode]);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 10);
  }, [isOpen, mode]);

  const submitNote = async () => {
    if (!noteText.trim()) return;
    addNote(noteText.trim());
    setNoteText("");
    setMode("command");
    setQuery("");
    window.dispatchEvent(
      new CustomEvent("freelanceos:toast", {
        detail: { message: "Note added", type: "success" },
      }),
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-2xl"
            onClick={resetPalette}
          />
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-3xl overflow-hidden rounded-[32px] border border-white/10 bg-[#07101c]/95 p-6 shadow-[0_40px_140px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/90">
                  Command palette
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Open actions instantly
                </h2>
              </div>
              <div className="rounded-full bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
                Esc to close
              </div>
            </div>

            <div className="mt-4">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-cyan-400">
                  <IconSearch className="h-5 w-5" />
                </div>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Search commands, clients, or projects"
                  className="w-full rounded-[28px] border border-white/10 bg-[#0b1726]/95 px-14 py-4 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_0.75fr]">
              <div className="rounded-[28px] border border-white/10 bg-[#061421]/90 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.25)] ring-1 ring-white/10">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.28em] text-zinc-400">Suggestions</p>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-zinc-300">
                    {visibleItems.length} results
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {visibleItems.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-zinc-400">
                      No matching commands. Try a broader search.
                    </div>
                  ) : (
                    visibleItems.map((item, index) => {
                      const isActive = index === activeIndex;
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            item.action();
                            if (item.id.startsWith("nav-") || item.id.startsWith("client-") || item.id.startsWith("project-")) {
                              resetPalette();
                            }
                          }}
                          className={`w-full rounded-[24px] border p-4 text-left transition ${
                            isActive
                              ? "border-cyan-400/50 bg-cyan-400/10 text-white shadow-[0_0_0_1px_rgba(56,189,248,0.2)]"
                              : "border-white/5 bg-white/5 text-zinc-200 hover:border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-3xl bg-zinc-900/80 text-cyan-300">
                              <ItemIcon className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold leading-6">{item.label}</p>
                              <p className="mt-1 text-sm leading-5 text-zinc-400">{item.subtitle}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-[#061421]/90 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.25)] ring-1 ring-white/10">
                <p className="text-xs uppercase tracking-[0.28em] text-zinc-400">Quick actions</p>
                <div className="mt-4 space-y-4">
                  {mode === "command" && (
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                      Start typing to find actions, clients, or projects.
                    </div>
                  )}

                  {mode === "create-note" && (
                    <div className="space-y-4">
                      <p className="text-sm font-semibold text-white">Capture a note</p>
                      <textarea
                        value={noteText}
                        onChange={(event) => setNoteText(event.target.value)}
                        rows={4}
                        placeholder="Quick note content"
                        className="w-full resize-none rounded-3xl border border-white/10 bg-[#0b1726]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                      />
                      <button
                        type="button"
                        onClick={submitNote}
                        className="inline-flex w-full items-center justify-center rounded-full bg-cyan-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-300"
                      >
                        Save note
                      </button>
                    </div>
                  )}

                  {mode === "create-client" && (
                    <div className="space-y-4">
                      <p className="text-sm font-semibold text-white">New client</p>
                      <input
                        value={clientName}
                        onChange={(event) => setClientName(event.target.value)}
                        placeholder="Client name"
                        className="w-full rounded-3xl border border-white/10 bg-[#0b1726]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                      />
                      <input
                        value={clientProject}
                        onChange={(event) => setClientProject(event.target.value)}
                        placeholder="Project name"
                        className="w-full rounded-3xl border border-white/10 bg-[#0b1726]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (clientName.trim() && clientProject.trim()) {
                            addClient({
                              name: clientName.trim(),
                              project: clientProject.trim(),
                              status: "prospect",
                              lastContact: new Date().toISOString().slice(0, 10),
                              followUp: new Date().toISOString().slice(0, 10),
                            });
                            setClientName("");
                            setClientProject("");
                            setMode("command");
                            setQuery("");
                            resetPalette();
                          }
                        }}
                        className="inline-flex w-full items-center justify-center rounded-full bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
                      >
                        Create client
                      </button>
                    </div>
                  )}

                  {mode === "create-project" && (
                    <div className="space-y-4">
                      <p className="text-sm font-semibold text-white">New project</p>
                      <input
                        value={projectName}
                        onChange={(event) => setProjectName(event.target.value)}
                        placeholder="Project name"
                        className="w-full rounded-3xl border border-white/10 bg-[#0b1726]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                      />
                      <input
                        value={projectClient}
                        onChange={(event) => setProjectClient(event.target.value)}
                        placeholder="Client name"
                        className="w-full rounded-3xl border border-white/10 bg-[#0b1726]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                      />
                      <input
                        type="date"
                        value={projectDue}
                        onChange={(event) => setProjectDue(event.target.value)}
                        className="w-full rounded-3xl border border-white/10 bg-[#0b1726]/95 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (projectName.trim() && projectClient.trim()) {
                            addProject({
                              name: projectName.trim(),
                              clientName: projectClient.trim(),
                              status: "planning",
                              due: projectDue,
                            });
                            setProjectName("");
                            setProjectClient("");
                            setProjectDue(new Date().toISOString().slice(0, 10));
                            setMode("command");
                            setQuery("");
                            resetPalette();
                          }
                        }}
                        className="inline-flex w-full items-center justify-center rounded-full bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300"
                      >
                        Create project
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
