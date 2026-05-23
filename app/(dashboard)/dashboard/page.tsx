"use client";

import { motion } from "framer-motion";
import { ClientTrackerTable } from "@/components/client-tracker-table";
import { PremiumCard } from "@/components/ui/premium-card";
import { QuickNoteCapture } from "@/components/quick-note-capture";
import { useDashboard } from "@/components/dashboard-store";

export default function DashboardPage() {
  const { clients, notes, hydrated } = useDashboard();

  const activeClients = clients.filter((c) => c.status === "active").length;
  const dueSoon = clients.filter((c) => {
    if (!c.followUp || c.status === "completed") return false;
    const d = new Date(c.followUp + "T12:00:00");
    const now = new Date();
    const week = new Date(now);
    week.setDate(week.getDate() + 7);
    return d >= now && d <= week;
  }).length;

  return (
    <div className="space-y-10">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="rounded-[32px] border border-white/10 bg-[#07101c]/85 p-8 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10"
      >
        <div className="grid gap-8 xl:grid-cols-[1fr_auto] xl:items-end">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/90">
              Workspace
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Dashboard
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
              Stay ahead of renewals, follow-ups, and client context in one calm,
              intentional workspace built for serious freelance work.
            </p>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-[#05101a]/85 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-400">Command palette</p>
            <p className="mt-3 text-lg font-semibold text-white">Cmd + K</p>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Instant navigation, notes, and quick actions from anywhere.
            </p>
          </div>
        </div>
      </motion.header>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_0.95fr]">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: "easeOut" }}
            className="grid gap-4 sm:grid-cols-3"
          >
            <StatCard
              label="Active clients"
              value={hydrated ? activeClients : "—"}
              hint="Current status"
            />
            <StatCard
              label="Follow-ups due"
              value={hydrated ? dueSoon : "—"}
              hint="In the next 7 days"
            />
            <StatCard
              label="Captured notes"
              value={hydrated ? notes.length : "—"}
              hint="Saved across the workspace"
            />
          </motion.div>

          <QuickNoteCapture />
          <ClientTrackerTable />
        </div>

        <aside className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.08, ease: "easeOut" }}
            className="rounded-[32px] border border-white/10 bg-[#07101c]/85 p-6 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/90">Insights</p>
            <div className="mt-6 grid gap-4">
              <div className="rounded-[28px] border border-white/10 bg-[#05101a]/85 px-4 py-4">
                <p className="text-sm text-zinc-400">Active clients</p>
                <p className="mt-2 text-3xl font-semibold text-white">{hydrated ? activeClients : "—"}</p>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-[#05101a]/85 px-4 py-4">
                <p className="text-sm text-zinc-400">Follow-ups due soon</p>
                <p className="mt-2 text-3xl font-semibold text-white">{hydrated ? dueSoon : "—"}</p>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-[#05101a]/85 px-4 py-4">
                <p className="text-sm text-zinc-400">Quick notes</p>
                <p className="mt-2 text-3xl font-semibold text-white">{hydrated ? notes.length : "—"}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.1, ease: "easeOut" }}
            className="rounded-[32px] border border-white/10 bg-[#07101c]/85 p-6 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-violet-300/90">Focus</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">Stay powerful, not busy.</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-400">
              Use the dashboard to spot friction immediately, simplify next steps,
              and keep premium client relationships moving forward.
            </p>
          </motion.div>
        </aside>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint: string;
}) {
  return (
    <PremiumCard className="p-6">
      <p className="text-xs uppercase tracking-[0.28em] text-zinc-400">{label}</p>
      <p className="mt-4 text-4xl font-semibold tracking-tight text-white">{value}</p>
      <p className="mt-3 text-sm leading-6 text-zinc-500">{hint}</p>
    </PremiumCard>
  );
}
