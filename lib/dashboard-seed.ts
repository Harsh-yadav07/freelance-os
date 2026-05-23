import type { Client, Project } from "./dashboard-types";

export const SEED_CLIENTS: Client[] = [
  {
    id: "c1",
    name: "Maya Chen",
    project: "Brand refresh & site",
    status: "active",
    lastContact: "2026-05-10",
    followUp: "2026-05-16",
  },
  {
    id: "c2",
    name: "Arcadia Labs",
    project: "API integration sprint",
    status: "active",
    lastContact: "2026-05-12",
    followUp: "2026-05-25",
  },
  {
    id: "c3",
    name: "Riverstone Creative",
    project: "Quarterly retainer",
    status: "paused",
    lastContact: "2026-05-01",
    followUp: "2026-05-28",
  },
  {
    id: "c4",
    name: "Atlas Fitness",
    project: "Mobile app MVP",
    status: "prospect",
    lastContact: "2026-05-18",
    followUp: "2026-05-26",
  },
  {
    id: "c5",
    name: "Lumen Analytics",
    project: "Dashboard redesign",
    status: "completed",
    lastContact: "2026-05-01",
    followUp: "2026-06-01",
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Brand refresh & site",
    clientName: "Maya Chen",
    status: "active",
    due: "2026-06-01",
  },
  {
    id: "p2",
    name: "API integration sprint",
    clientName: "Northwind Labs",
    status: "review",
    due: "2026-05-22",
  },
  {
    id: "p3",
    name: "Mobile app MVP",
    clientName: "Atlas Fitness",
    status: "planning",
    due: "2026-07-15",
  },
];
