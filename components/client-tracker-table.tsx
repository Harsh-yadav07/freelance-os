"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AiFollowUpButton } from "@/components/ai-follow-up-button";
import { CreateClientModal } from "@/components/create-client-modal";
import { useDashboard } from "@/components/dashboard-store";
import type { Client, ClientStatus } from "@/lib/dashboard-types";

const statusStyles: Record<
  ClientStatus,
  { label: string; className: string }
> = {
  active: {
    label: "Active",
    className:
      "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25",
  },
  paused: {
    label: "Paused",
    className: "bg-amber-500/15 text-amber-200 ring-amber-500/25",
  },
  prospect: {
    label: "Prospect",
    className: "bg-sky-500/15 text-sky-200 ring-sky-500/25",
  },
  completed: {
    label: "Done",
    className: "bg-zinc-500/20 text-zinc-300 ring-zinc-500/25",
  },
};

function isOverdue(iso: string) {
  if (!iso) return false;
  const d = new Date(iso + "T12:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
}

type ClientTrackerTableProps = {
  showToolbar?: boolean;
};

export function ClientTrackerTable({ showToolbar = true }: ClientTrackerTableProps) {
  const { clients, updateClient, addClient, deleteClient, hydrated } =
    useDashboard();
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    { id: string; name: string } | null
  >(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.project.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q),
    );
  }, [clients, query]);

  const handleCreateClient = async (newClient: Omit<Client, "id">) => {
    setIsCreating(true);
    try {
      await addClient(newClient);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteClient = (client: Client) => {
    setDeleteTarget({ id: client.id, name: client.name });
  };

  const handleCancelDelete = () => {
    setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setDeletingId(deleteTarget.id);
    setIsDeleting(true);
    setDeleteTarget(null);

    const success = await deleteClient(deleteTarget.id);

    if (success) {
      window.dispatchEvent(
        new CustomEvent("freelanceos:toast", {
          detail: { message: "Client deleted", type: "success" },
        }),
      );
    } else {
      window.dispatchEvent(
        new CustomEvent("freelanceos:toast", {
          detail: { message: "Failed to delete client", type: "error" },
        }),
      );
    }

    setDeletingId(null);
    setIsDeleting(false);
  };

  const handleStatusChange = async (clientId: string, newStatus: ClientStatus) => {
    await updateClient(clientId, { status: newStatus });
  };

  const handleDateChange = async (clientId: string, field: "lastContact" | "followUp", date: string) => {
    await updateClient(clientId, { [field]: date });
  };

  if (!hydrated) {
    return (
      <div className="space-y-3 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6">
        <div className="h-8 w-32 animate-pulse rounded bg-zinc-800/50" />
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-zinc-800/30" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-[32px] border border-white/10 bg-[#07101c]/85 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10">
      <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Client tracker
          </h2>
          <p className="text-sm text-zinc-400">
            {clients.length} total · manage your client relationships
          </p>
        </div>
        {showToolbar && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, project, status…"
              className="h-11 w-full min-w-[200px] rounded-[28px] border border-white/10 bg-[#061421]/95 px-4 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 sm:w-56"
            />
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[28px] border border-white/10 bg-cyan-400/10 px-4 text-sm font-semibold text-cyan-200 transition hover:border-cyan-400/20 hover:bg-cyan-400/15"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add client
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center px-6 py-12">
          <div className="mb-4 rounded-full bg-zinc-800/50 p-3">
            <svg className="h-6 w-6 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 6a3 3 0 11-6 0 3 3 0 016 0zM6 20h12a6 6 0 00-6-6 6 6 0 00-6 6z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">No clients yet</h3>
          <p className="mt-1 text-sm text-zinc-400">
            {query ? "Try adjusting your search" : "Create your first client to get started"}
          </p>
          {!query && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-4 rounded-lg bg-emerald-600/20 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-600/30"
            >
              Add a Client
            </button>
          )}
        </div>
      )}

      {/* Table */}
      {filtered.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs font-semibold uppercase tracking-[0.28em] text-zinc-500">
                <th className="sticky top-0 z-10 bg-[#07101c]/95 px-5 py-3">Client</th>
                <th className="sticky top-0 z-10 hidden bg-[#07101c]/95 px-5 py-3 md:table-cell">Project</th>
                <th className="sticky top-0 z-10 bg-[#07101c]/95 px-5 py-3">Status</th>
                <th className="sticky top-0 z-10 hidden bg-[#07101c]/95 px-5 py-3 lg:table-cell">Last Contact</th>
                <th className="sticky top-0 z-10 hidden bg-[#07101c]/95 px-5 py-3 lg:table-cell">Follow-up</th>
                <th className="sticky top-0 z-10 bg-[#07101c]/95 px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence initial={false}>
                {filtered.map((client) => (
                  <motion.tr
                    key={client.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, height: 0, transition: { duration: 0.18 } }}
                    className="transition hover:bg-white/5"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{client.name}</p>
                      <p className="text-sm text-zinc-500 md:hidden">{client.project}</p>
                    </td>
                    <td className="hidden px-5 py-4 text-sm text-zinc-400 md:table-cell">
                      {client.project}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={client.status}
                        onChange={(e) => handleStatusChange(client.id, e.target.value as ClientStatus)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${statusStyles[client.status].className} outline-none transition hover:ring-2 focus:ring-2`}
                      >
                        <option value="prospect">Prospect</option>
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                    <td className="hidden px-5 py-4 lg:table-cell">
                      <input
                        type="date"
                        value={client.lastContact}
                        onChange={(e) => handleDateChange(client.id, "lastContact", e.target.value)}
                        className="min-w-[140px] rounded-[24px] border border-white/10 bg-[#061421]/95 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                      />
                    </td>
                    <td className="hidden px-5 py-4 lg:table-cell">
                      <input
                        type="date"
                        value={client.followUp}
                        onChange={(e) => handleDateChange(client.id, "followUp", e.target.value)}
                        className={`min-w-[140px] rounded-[24px] px-3 py-2 text-sm outline-none transition focus:outline-none focus:ring-2 focus:ring-cyan-400/20 ${
                          isOverdue(client.followUp)
                            ? "border border-red-500/50 bg-red-900/20 text-red-300"
                            : "border border-white/10 bg-[#061421]/95 text-white"
                        }`}
                      />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <AiFollowUpButton client={client} />
                        <button
                          onClick={() => handleDeleteClient(client)}
                          disabled={deletingId === client.id}
                          className="rounded p-1.5 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                          title="Delete client"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* Create Client Modal */}
      <CreateClientModal
        isOpen={isModalOpen}
        isLoading={isCreating}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateClient}
      />

      <AnimatePresence>
        {deleteTarget ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              onClick={handleCancelDelete}
            />
            <motion.div
              className="relative w-full max-w-md rounded-[28px] border border-white/10 bg-zinc-950/95 p-6 shadow-2xl shadow-black/50"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-400/90">
                  Delete client?
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                  Are you sure you want to delete this client?
                </h2>
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  This action cannot be undone. The client will be removed from your dashboard and database.
                </p>
              </div>
              <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/80 p-4">
                <p className="text-sm text-zinc-500">Client</p>
                <p className="mt-1 text-base font-medium text-white">{deleteTarget.name}</p>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelDelete}
                  className="min-w-[120px] rounded-2xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="min-w-[120px] rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-500/15 transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Delete client"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
