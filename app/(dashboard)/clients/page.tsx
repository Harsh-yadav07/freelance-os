"use client";

import { motion } from "framer-motion";
import { ClientTrackerTable } from "@/components/client-tracker-table";

export default function ClientsPage() {
  return (
    <div className="space-y-10">
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="rounded-[32px] border border-white/10 bg-[#07121d]/85 p-8 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/90">Directory</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Clients</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-400 sm:text-base">
          Adjust client status, follow-up timing, and project context in a precise, distraction-free table.
        </p>
      </motion.header>
      <ClientTrackerTable />
    </div>
  );
}
