"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Client,
  Note,
  Project,
  ProjectInput,
  OnboardingProfile,
  OnboardingProfileInput,
} from "@/lib/dashboard-types";
import { SEED_CLIENTS, SEED_PROJECTS } from "@/lib/dashboard-seed";
import { supabase } from "@/lib/supabase";
import {
  getClientsByUser,
  createClient as dbCreateClient,
  updateClient as dbUpdateClient,
  deleteClient as dbDeleteClient,
} from "@/lib/client-db";
import {
  getOnboardingProfileByUser,
  saveOnboardingProfile as saveOnboardingProfileToDb,
} from "@/lib/onboarding-db";
import {
  getProjectsByUser,
  createProject as dbCreateProject,
  updateProject as dbUpdateProject,
  deleteProject as dbDeleteProject,
} from "@/lib/project-db";

const STORAGE_KEY = "freelance-os-dashboard-v1";

type Persisted = {
  clients: Client[];
  notes: Note[];
  projects: Project[];
};

type DashboardContextValue = {
  hydrated: boolean;
  clients: Client[];
  notes: Note[];
  projects: Project[];
  onboardingProfile: OnboardingProfile | null;
  onboardingComplete: boolean;
  showOnboarding: boolean;
  setShowOnboarding: (value: boolean) => void;
  saveOnboardingProfile: (profile: OnboardingProfileInput) => Promise<void>;
  isSavingOnboarding: boolean;
  addNote: (content: string) => void;
  deleteNote: (id: string) => void;
  updateClient: (id: string, patch: Partial<Omit<Client, "id">>) => Promise<void>;
  addClient: (client: Omit<Client, "id">) => void;
  deleteClient: (id: string) => Promise<boolean>;
  addProject: (project: ProjectInput) => Promise<void>;
  deleteProject: (id: string) => Promise<boolean>;
  updateProject: (
    id: string,
    patch: Partial<Omit<Project, "id" | "createdAt" | "updatedAt" | "userId">>,
  ) => Promise<void>;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

function loadPersisted(): Persisted | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Persisted;
    if (!parsed.clients || !parsed.notes || !parsed.projects) return null;
    return parsed;
  } catch {
    return null;
  }
}

function defaultState(): Persisted {
  return {
    clients: SEED_CLIENTS,
    notes: [],
    projects: SEED_PROJECTS,
  };
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [clients, setClients] = useState<Client[]>(SEED_CLIENTS);
  const [notes, setNotes] = useState<Note[]>([]);
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [userId, setUserId] = useState<string | null>(null);
  const [useSupabase, setUseSupabase] = useState(false);
  const [onboardingProfile, setOnboardingProfile] = useState<OnboardingProfile | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isSavingOnboarding, setIsSavingOnboarding] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user?.id) {
        setUserId(session.user.id);
        setUseSupabase(true);
        // Load clients from Supabase
        const supabaseClients = await getClientsByUser(session.user.id);
        setClients(supabaseClients.length > 0 ? supabaseClients : SEED_CLIENTS);

        const supabaseProjects = await getProjectsByUser(session.user.id);
        setProjects(supabaseProjects.length > 0 ? supabaseProjects : SEED_PROJECTS);

        const onboarding = await getOnboardingProfileByUser(session.user.id);
        setOnboardingProfile(onboarding);
        setShowOnboarding(!Boolean(onboarding));
      } else {
        // Load from localStorage if not authenticated
        const saved = loadPersisted();
        if (saved) {
          setClients(saved.clients);
          setNotes(saved.notes);
          setProjects(saved.projects);
        } else {
          const initial = defaultState();
          setClients(initial.clients);
          setNotes(initial.notes);
          setProjects(initial.projects);
        }
      }
      setHydrated(true);
    };

    getUser();
  }, []);

  useEffect(() => {
    if (!hydrated || !useSupabase) return;
    if (!userId) return;

    // Persist to localStorage as backup
    const payload: Persisted = { clients, notes, projects };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [clients, notes, projects, hydrated, useSupabase, userId]);

  const addNote = useCallback((content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const note: Note = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `n-${Date.now()}`,
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setNotes((prev) => [note, ...prev]);
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const updateClient = useCallback(
    async (id: string, patch: Partial<Omit<Client, "id">>) => {
      let previousClients: Client[] | null = null;

      setClients((prev) => {
        previousClients = prev;
        return prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
      });

      if (!id || typeof id !== "string" || id.trim() === "") {
        const message = "Cannot update client: invalid id provided";
        console.error(message, { id, patch });
        window.dispatchEvent(
          new CustomEvent("freelanceos:toast", {
            detail: { message, type: "error" },
          }),
        );
        if (previousClients) setClients(previousClients);
        return;
      }

      if (id.startsWith("c-temp-")) {
        const message =
          "Cannot persist update for temporary optimistic client before creation completes";
        console.error(message, { id, patch });
        window.dispatchEvent(
          new CustomEvent("freelanceos:toast", {
            detail: { message, type: "error" },
          }),
        );
        if (previousClients) setClients(previousClients);
        return;
      }

      if (useSupabase && userId) {
        try {
          const result = await dbUpdateClient(id, patch);

          setClients((prev) =>
            prev.map((c) => (c.id === id ? result : c)),
          );

          window.dispatchEvent(
            new CustomEvent("freelanceos:toast", {
              detail: { message: "Client update saved", type: "success" },
            }),
          );
        } catch (error) {
          console.error("Failed to update client in Supabase", {
            clientId: id,
            payload: patch,
            error,
          });

          if (previousClients) {
            setClients(previousClients);
          }

          const message =
            error instanceof Error
              ? error.message
              : "Failed to persist client update";

          window.dispatchEvent(
            new CustomEvent("freelanceos:toast", {
              detail: { message, type: "error" },
            }),
          );
        }
      }
    },
    [useSupabase, userId],
  );

  const addClient = useCallback(
    async (client: Omit<Client, "id">) => {
      if (useSupabase && userId) {
        // Optimistic create locally with a temporary id
        const tempId =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `c-temp-${Date.now()}`;
        const tempClient: Client = { ...client, id: tempId } as Client;
        setClients((prev) => [tempClient, ...prev]);

        try {
          const result = await dbCreateClient(userId, client);
          if (!result) {
            throw new Error("Failed to create client in Supabase");
          }

          // Replace temp client with result
          setClients((prev) => {
            return [result, ...prev.filter((c) => c.id !== tempId)];
          });

          // Ensure server-state consistency by re-fetching
          try {
            const refreshed = await getClientsByUser(userId);
            setClients(refreshed.length > 0 ? refreshed : [result]);
          } catch (refetchErr) {
            console.warn("Warning: failed to refetch clients after create", refetchErr);
          }
          // Emit a toast event for UI
          try {
            window.dispatchEvent(
              new CustomEvent("freelanceos:toast", {
                detail: { message: "Client created", type: "success" },
              }),
            );
          } catch (e) {
            /* ignore */
          }
        } catch (err) {
          // Revert optimistic update
          setClients((prev) => prev.filter((c) => c.id !== tempId));
          console.error("createClient error:", err instanceof Error ? err.message : err);
          throw err;
        }
      } else {
        // Create locally (no Supabase)
        const id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `c-${Date.now()}`;
        setClients((prev) => [...prev, { ...client, id }]);
      }
    },
    [useSupabase, userId],
  );

  const deleteClient = useCallback(
    async (id: string) => {
      let previousClients: Client[] | null = null;

      setClients((prev) => {
        previousClients = prev;
        return prev.filter((c) => c.id !== id);
      });

      let success = true;

      if (useSupabase && userId) {
        success = await dbDeleteClient(id);
        if (!success) {
          console.error("Failed to delete client from Supabase");
          if (previousClients) {
            setClients(previousClients);
          } else {
            const refreshed = await getClientsByUser(userId);
            setClients(refreshed);
          }
        }
      }

      return success;
    },
    [useSupabase, userId],
  );

  const addProject = useCallback(
    async (project: ProjectInput) => {
      if (useSupabase && userId) {
        const tempId =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `p-temp-${Date.now()}`;

        const tempProject: Project = {
          ...project,
          id: tempId,
        } as Project;

        setProjects((prev) => [tempProject, ...prev]);

        try {
          const result = await dbCreateProject(userId, project);
          setProjects((prev) => [result, ...prev.filter((p) => p.id !== tempId)]);

          try {
            const refreshed = await getProjectsByUser(userId);
            setProjects(refreshed.length > 0 ? refreshed : [result]);
          } catch (refetchErr) {
            console.warn("Failed to refresh projects after create", refetchErr);
          }
        } catch (err) {
          setProjects((prev) => prev.filter((p) => p.id !== tempId));
          console.error("createProject error:", err instanceof Error ? err.message : err);
          throw err;
        }
      } else {
        const id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `p-${Date.now()}`;
        setProjects((prev) => [...prev, { ...project, id }]);
      }
    },
    [useSupabase, userId],
  );

  const updateProject = useCallback(
    async (
      id: string,
      patch: Partial<Omit<Project, "id" | "createdAt" | "updatedAt" | "userId">>,
    ) => {
      let previousProjects: Project[] | null = null;
      setProjects((prev) => {
        previousProjects = prev;
        return prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
      });

      if (useSupabase && userId) {
        try {
          const updated = await dbUpdateProject(id, patch);
          setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
        } catch (error) {
          console.error("Failed to update project in Supabase", { id, patch, error });
          if (previousProjects) {
            setProjects(previousProjects);
          }
          throw error;
        }
      }
    },
    [useSupabase, userId],
  );

  const deleteProject = useCallback(
    async (id: string) => {
      let previousProjects: Project[] | null = null;
      setProjects((prev) => {
        previousProjects = prev;
        return prev.filter((p) => p.id !== id);
      });

      if (useSupabase && userId) {
        const success = await dbDeleteProject(id);
        if (!success) {
          console.error("Failed to delete project from Supabase");
          if (previousProjects) {
            setProjects(previousProjects);
          } else {
            const refreshed = await getProjectsByUser(userId);
            setProjects(refreshed);
          }
        }
        return success;
      }

      return true;
    },
    [useSupabase, userId],
  );

  const saveOnboardingProfile = useCallback(
    async (profile: OnboardingProfileInput) => {
      if (!userId || !useSupabase) {
        return;
      }

      setIsSavingOnboarding(true);
      try {
        const result = await saveOnboardingProfileToDb(userId, profile);
        if (result) {
          setOnboardingProfile(result);
          setShowOnboarding(false);
        } else {
          throw new Error("Unable to save onboarding profile.");
        }
      } finally {
        setIsSavingOnboarding(false);
      }
    },
    [userId, useSupabase],
  );

  const value = useMemo<DashboardContextValue>(
    () => ({
      hydrated,
      clients,
      notes,
      projects,
      onboardingProfile,
      onboardingComplete: Boolean(onboardingProfile),
      showOnboarding,
      setShowOnboarding,
      saveOnboardingProfile,
      isSavingOnboarding,
      addNote,
      deleteNote,
      updateClient,
      addClient,
      deleteClient,
      addProject,
      deleteProject,
      updateProject,
    }),
    [
      hydrated,
      clients,
      notes,
      projects,
      onboardingProfile,
      showOnboarding,
      setShowOnboarding,
      saveOnboardingProfile,
      isSavingOnboarding,
      addNote,
      deleteNote,
      updateClient,
      addClient,
      deleteClient,
      addProject,
      deleteProject,
      updateProject,
    ],
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used within DashboardProvider");
  }
  return ctx;
}
