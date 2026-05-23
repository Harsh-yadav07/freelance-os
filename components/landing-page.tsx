"use client";
import Link from "next/link";
import { WaitlistForm } from "@/components/waitlist-form";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { CinematicHero } from "@/components/ui/cinematic-hero";

const features = [
  {
    title: "Client timeline",
    description:
      "Track every relationship with status, last contact, and follow-up timing in one clear view.",
    icon: IconUsers,
    iconColor: "text-emerald-300",
  },
  {
    title: "Follow-up drafting",
    description:
      "Draft outreach from context and next-step intent without switching screens.",
    icon: IconSparkles,
    iconColor: "text-violet-300",
  },
  {
    title: "Project pulse",
    description:
      "Surface deadlines, priorities, and work status with subtle actionable signals.",
    icon: IconClock,
    iconColor: "text-cyan-300",
  },
  {
    title: "Notes inbox",
    description:
      "Capture decisions and next actions in a focused workspace.",
    icon: IconNotes,
    iconColor: "text-sky-300",
  },
  {
    title: "Command flow",
    description:
      "Open clients, projects, or notes instantly so work stays in rhythm.",
    icon: IconCommand,
    iconColor: "text-violet-300",
  },
  {
    title: "Private workspace",
    description:
      "Stay focused in an interface built for calm, professional work.",
    icon: IconShield,
    iconColor: "text-emerald-300",
  },
] as const;

const testimonials = [
  {
    quote:
      "FreelanceOS feels like a quieter control room for my business. It keeps clients and next actions visible without distraction.",
    author: "Mina Lowe, Design consultant",
  },
  {
    quote:
      "The dashboard is restrained and reliable. I get what I need quickly, not more than I should.",
    author: "Samir Patel, Strategy lead",
  },
];

export function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.05),transparent_18%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.03),transparent_18%)] opacity-55" />

      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-10 lg:px-8 lg:pt-12">
        <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 rounded-[28px] border border-white/10 bg-[#08101f]/90 px-5 py-4 shadow-[0_24px_80px_rgba(0,0,0,0.25)] ring-1 ring-white/10">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#0d172b] text-xl font-semibold text-cyan-200 ring-1 ring-white/10">
              F
            </div>
            <div>
              <p className="text-sm font-semibold text-white">FreelanceOS</p>
              <p className="text-[11px] tracking-[0.24em] text-zinc-500">Focused freelance workspace</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/login" className="btn-ghost inline-flex items-center justify-center rounded-[28px] px-5 py-3 text-sm font-semibold transition">
              Sign in
            </Link>
            <Link href="#features" className="btn-secondary inline-flex items-center justify-center rounded-[28px] px-5 py-3 text-sm font-semibold transition">
              Explore features
            </Link>
          </div>
        </header>

        <CinematicHero
          title="Run your freelance business without losing track of clients, deadlines, or follow-ups."
          subtitle="A calm, precise workspace"
          description="Track clients, projects, notes, and messages in one concise console for freelance work."
          actions={(
            <>
              <Link href="/login">
                <NeonButton className="min-w-[180px]">Sign in</NeonButton>
              </Link>
              <Link href="#workflow">
                <NeonButton variant="secondary" className="min-w-[180px]">
                  View workflow
                </NeonButton>
              </Link>
            </>
          )}
          stats={[
            { label: "Active clients", value: "14" },
            { label: "Projects", value: "24" },
            { label: "Notes", value: "193" },
          ]}
        />

        <section id="features" className="mt-16 grid gap-5 md:grid-cols-3 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <GlassCard key={feature.title} className="p-6">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-[#0c1622] ring-1 ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <Icon className={`h-6 w-6 ${feature.iconColor}`} />
                </div>
                <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-400">{feature.description}</p>
              </GlassCard>
            );
          })}
        </section>

        <section id="workflow" className="mt-16 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <GlassCard className="p-8">
            <div className="space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/90">Workflow preview</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">A quiet console for managing work.</h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
                  Move from client updates to project milestones and follow-up preparation without extra tabs or clutter.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Context", detail: "Client status and notes in one view." },
                  { label: "Action", detail: "Set next touchpoints and due dates." },
                  { label: "Review", detail: "Keep the most important details visible." },
                ].map((item) => (
                  <div key={item.label} className="rounded-[28px] border border-white/10 bg-[#08131d]/80 px-5 py-4 text-sm text-zinc-300">
                    <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">{item.label}</p>
                    <p className="mt-3 leading-6 text-white">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-[32px] border border-white/10 bg-[#08131d]/90 p-6 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-violet-300/80">Live client view</p>
                    <p className="mt-2 text-lg font-semibold text-white">Client data, status, and next step in one panel.</p>
                  </div>
                  <span className="rounded-full bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.28em] text-zinc-300 ring-1 ring-white/10">
                    8 clients in view
                  </span>
                </div>
                <div className="mt-6 space-y-3">
                  {[
                    { name: "Nova Media", status: "Active", next: "Today" },
                    { name: "Horizon Co.", status: "Prospect", next: "2 days" },
                    { name: "Violet Labs", status: "Paused", next: "Tomorrow" },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#06111d]/90 px-4 py-3 text-sm text-zinc-300 transition hover:border-cyan-300/20">
                      <div>
                        <p className="font-medium text-white">{item.name}</p>
                        <p className="text-xs text-zinc-500">{item.status}</p>
                      </div>
                      <p className="rounded-full bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300 ring-1 ring-white/10">{item.next}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-8">
            <p className="text-xs uppercase tracking-[0.32em] text-violet-300/90">Follow-up preview</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Draft replies with client context.</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400">
              Keep follow-ups direct, professional, and easy to send when a conversation needs momentum.
            </p>
            <div className="mt-8 space-y-4 rounded-[32px] border border-white/10 bg-[#09111f]/90 p-6 text-sm text-zinc-300 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.24em] text-zinc-500">
                <span>Follow-up draft</span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-cyan-200 ring-1 ring-white/10">Professional tone</span>
              </div>
              <p className="leading-7 text-white">
                Hi Maya, I reviewed the revised scope and flagged a few timing options that keep the launch on track. Let me know which window works for a short alignment call this week.
              </p>
            </div>
          </GlassCard>
        </section>

        <section className="mt-16 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
          <GlassCard className="p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/90">Client tracking</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">A more precise view of your relationships.</h2>
              </div>
              <span className="rounded-full bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.28em] text-zinc-300 ring-1 ring-white/10">
                Live updates
              </span>
            </div>
            <div className="mt-8 overflow-hidden rounded-[32px] border border-white/10 bg-[#08121e]/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
              <div className="grid grid-cols-[1.5fr_1fr_1fr_0.85fr] gap-4 border-b border-white/10 px-5 py-4 text-xs uppercase tracking-[0.24em] text-zinc-500">
                <span>Client</span>
                <span>Status</span>
                <span>Follow-up</span>
                <span className="text-right">Project</span>
              </div>
              <div className="divide-y divide-white/5">
                {[
                  { name: "Nova Media", status: "Active", followUp: "Today", project: "Website refresh" },
                  { name: "Violet Labs", status: "Paused", followUp: "Tomorrow", project: "Identity system" },
                  { name: "Horizon Co.", status: "Prospect", followUp: "2 days", project: "Discovery" },
                ].map((item) => (
                  <div key={item.name} className="grid grid-cols-[1.5fr_1fr_1fr_0.85fr] gap-4 px-5 py-4 text-sm text-zinc-300 transition hover:bg-white/5">
                    <div>
                      <p className="font-medium text-white">{item.name}</p>
                    </div>
                    <div>
                      <span className="inline-flex rounded-full bg-white/5 px-3 py-1 text-xs text-cyan-200 ring-1 ring-white/10">{item.status}</span>
                    </div>
                    <div>{item.followUp}</div>
                    <div className="text-right text-zinc-400">{item.project}</div>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-8">
            <p className="text-xs uppercase tracking-[0.32em] text-violet-300/90">Testimonials</p>
            <div className="mt-6 space-y-5">
              {testimonials.map((item) => (
                <div key={item.author} className="rounded-[28px] border border-white/10 bg-[#08131d]/90 p-5 text-sm text-zinc-300">
                  <p className="leading-7 text-white">“{item.quote}”</p>
                  <p className="mt-4 text-xs uppercase tracking-[0.24em] text-zinc-500">{item.author}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>

        <section className="mt-16 rounded-[32px] border border-white/10 bg-[#07101c]/90 p-8 shadow-[0_34px_100px_rgba(0,0,0,0.28)] ring-1 ring-white/10">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_auto] lg:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/90">Ready to move forward</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Start with a workspace built for serious freelancers.</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
                Sign in to continue, or request access and see how your client work feels when the interface is calm, organized, and practical.
              </p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-[#08131d]/95 p-6">
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function IconUsers({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}

function IconSparkles({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
    </svg>
  );
}

function IconNotes({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  );
}

function IconClock({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconCommand({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 7.757a4 4 0 00-5.657 0L10 9.757a4 4 0 100 4.486l1.999 1.999a4 4 0 105.657-5.657L14.657 11.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.343 16.243a4 4 0 005.657 0l1.999-1.999a4 4 0 10-5.657-5.657L8.343 9.5" />
    </svg>
  );
}

function IconShield({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3.5v4.75c0 4.97-3.582 9.653-7 10.75-3.418-1.097-7-5.78-7-10.75V6.5L12 3z" />
    </svg>
  );
}
