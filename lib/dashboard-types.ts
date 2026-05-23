export type ClientStatus = "active" | "paused" | "prospect" | "completed";

export type Client = {
  id: string;
  name: string;
  project: string;
  status: ClientStatus;
  lastContact: string;
  followUp: string;
};

export type OnboardingProfile = {
  id: string;
  userId: string;
  isBeginner: boolean;
  service: string;
  biggestStruggle: string;
  clientCount: number;
  completedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type OnboardingProfileInput = Omit<OnboardingProfile, "id" | "userId" | "completedAt" | "createdAt" | "updatedAt"> & {
  userId?: string;
};

export type Note = {
  id: string;
  content: string;
  createdAt: string;
};

export type ProjectStatus = "planning" | "active" | "review" | "completed";

export type Project = {
  id: string;
  name: string;
  clientName: string;
  status: ProjectStatus;
  due: string;
  createdAt?: string;
  updatedAt?: string;
  userId?: string;
};

export type ProjectInput = Omit<Project, "id" | "createdAt" | "updatedAt" | "userId">;
