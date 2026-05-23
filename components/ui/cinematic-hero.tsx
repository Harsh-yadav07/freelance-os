import type { ReactNode } from "react";
import { GlassCard } from "@/components/ui/glass-card";

type CinematicHeroProps = {
  title: string;
  subtitle: string;
  description: string;
  actions: ReactNode;
  stats?: Array<{ label: string; value: string }>;
  className?: string;
};

export function CinematicHero({
  title,
  subtitle,
  description,
  actions,
  stats,
  className = "",
}: CinematicHeroProps) {
  return (
    <section className={`relative overflow-hidden rounded-[28px] border border-white/10 bg-[#07101c]/92 p-8 shadow-[0_20px_70px_rgba(0,0,0,0.24)] ring-1 ring-white/10 ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.04),transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.03),transparent_20%)] opacity-55" />
      <div className="relative grid gap-10 lg:grid-cols-[1fr_0.95fr]">
        <div className="space-y-6">
          <p className="section-label text-violet-300/85">{subtitle}</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">
            {description}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">{actions}</div>
          {stats ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <GlassCard key={stat.label} className="p-5 bg-[#09111f]/90 border-white/10" hoverEffect={false}>
                  <p className="text-sm uppercase tracking-[0.28em] text-zinc-400">{stat.label}</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{stat.value}</p>
                </GlassCard>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1422]/92 p-6 shadow-[0_22px_70px_rgba(0,0,0,0.22)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.03),transparent_44%)] opacity-40" />
          <div className="relative grid gap-6">
            <div className="flex items-center justify-between rounded-[24px] border border-white/10 bg-white/5 px-4 py-3 text-xs text-zinc-300">
              <span>Workspace</span>
              <span className="rounded-full bg-violet-500/10 px-3 py-1 text-[11px] text-violet-200">Live</span>
            </div>
            <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#08111f]/85 p-5">
              <div className="flex items-center justify-between gap-4 text-sm text-zinc-400">
                <div className="space-y-1">
                  <p className="font-medium text-white">Client list</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Status, due date, next touch</p>
                </div>
                <div className="rounded-full bg-white/5 px-3 py-1 text-xs text-cyan-200 ring-1 ring-white/10">
                  12 entries
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Violet Labs", status: "Active", effort: "3d" },
                  { label: "Nova Media", status: "Pause", effort: "1w" },
                  { label: "Horizon Co.", status: "Prospect", effort: "—" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-[#08101d]/85 px-4 py-3 text-sm transition hover:border-cyan-300/20">
                    <div>
                      <p className="font-medium text-white">{item.label}</p>
                      <p className="text-xs text-zinc-500">{item.status}</p>
                    </div>
                    <p className="rounded-full bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300 ring-1 ring-white/10">{item.effort}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Next follow-up", value: "Today" },
                { label: "Open notes", value: "18" },
              ].map((item) => (
                <div key={item.label} className="rounded-[28px] border border-white/10 bg-[#08111f]/85 px-4 py-4 text-sm text-zinc-300">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">{item.label}</p>
                  <p className="mt-3 text-xl font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
