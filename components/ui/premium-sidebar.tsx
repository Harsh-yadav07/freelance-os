"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export type SidebarItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

type PremiumSidebarProps = {
  items: SidebarItem[];
  activePath: string;
  onLogout: () => void;
};

export function PremiumSidebar({
  items,
  activePath,
  onLogout,
}: PremiumSidebarProps) {
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-50 w-80 border-r border-white/10 bg-[#050612]/95 backdrop-blur-sm shadow-[0_24px_64px_rgba(0,0,0,0.22)]">
      <div className="relative h-full overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-black/5" />

        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-6 py-6">
            <Link href="/dashboard" className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-[#08101d]/90 px-4 py-4 transition hover:border-white/15">
              <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#0c1728] text-xl font-semibold text-cyan-200 ring-1 ring-white/10">
                F
              </div>
              <div>
                <p className="text-sm font-semibold text-white">FreelanceOS</p>
                <p className="text-[11px] tracking-[0.24em] text-zinc-500">Command center</p>
              </div>
            </Link>
          </div>

          <nav className="flex flex-1 flex-col gap-2 px-4 py-6">
            {items.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? activePath === "/dashboard"
                  : activePath.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-[24px] px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-white/5 text-white ring-1 ring-white/10"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-3xl ${
                      active
                        ? "bg-cyan-500/15 text-cyan-200"
                        : "bg-zinc-900/80 text-zinc-500 group-hover:bg-zinc-800/80 group-hover:text-white"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 px-6 py-5">
            <div className="rounded-[28px] border border-white/10 bg-[#08101d]/95 p-4 text-sm text-zinc-300 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Workspace status</p>
              <div className="mt-4 space-y-3 text-sm text-white">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-3 py-3 ring-1 ring-white/10">
                  <span>Secure sync</span>
                  <span className="text-xs text-cyan-200">Enabled</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-3 py-3 ring-1 ring-white/10">
                  <span>Local-first</span>
                  <span className="text-xs text-zinc-400">Workspace mode</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-3 py-3 ring-1 ring-white/10">
                  <span>System</span>
                  <span className="text-xs text-emerald-300">Online</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="mt-4 inline-flex w-full items-center justify-center rounded-[24px] bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
