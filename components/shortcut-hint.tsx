"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

export function ShortcutHint({ className = "" }: { className?: string }) {
  const isMac = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    const platform = navigator.platform || "";
    const userAgent = navigator.userAgent || "";
    return /Mac|iPhone|iPad|iPod/.test(platform) || /Mac/.test(userAgent);
  }, []);

  const shortcut = isMac ? "Cmd + K" : "Ctrl + K";

  return (
    <motion.div
      className={`inline-flex items-center gap-2 rounded-3xl border border-slate-800 bg-slate-900/85 px-3 py-2 text-xs font-medium text-slate-300 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] transition hover:border-slate-700 hover:text-white ${className}`}
      title="Quick search & actions"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <span className="rounded-full bg-zinc-800/80 px-2 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-400 shadow-sm shadow-black/20">
        {shortcut}
      </span>
      <span className="text-slate-400">Quick search & actions</span>
    </motion.div>
  );
}
