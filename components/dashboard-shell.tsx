"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, Folder, LayoutDashboard, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useDashboard } from "@/components/dashboard-store";
import { OnboardingModal } from "@/components/onboarding-modal";
import { CommandPalette } from "@/components/command-palette";
import { FloatingPanel } from "@/components/ui/floating-panel";
import { PremiumSidebar, type SidebarItem } from "@/components/ui/premium-sidebar";
import { ShortcutHint } from "@/components/shortcut-hint";

const nav: SidebarItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/projects", label: "Projects", icon: Folder },
  { href: "/notes", label: "Notes", icon: FileText },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    onboardingComplete,
    showOnboarding,
    setShowOnboarding,
    saveOnboardingProfile,
    isSavingOnboarding,
  } = useDashboard();

  const [toast, setToast] = useState<{ message: string; type?: string } | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    function onToast(e: Event) {
      const detail = (e as CustomEvent).detail as { message: string; type?: string };
      setToast(detail || { message: "Done" });
      window.setTimeout(() => setToast(null), 3000);
    }
    window.addEventListener("freelanceos:toast", onToast as EventListener);
    return () => window.removeEventListener("freelanceos:toast", onToast as EventListener);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#04060f] text-zinc-100">
      <PremiumSidebar items={nav} activePath={pathname} onLogout={handleLogout} />

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileNavOpen(false)} />
          <div className="relative h-full w-full max-w-xs border-r border-white/10 bg-[#050612]/95 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/90">Menu</p>
                <p className="text-sm font-semibold text-white">Navigation</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white transition hover:bg-white/10"
              >
                Close
              </button>
            </div>
            <nav className="mt-6 space-y-2">
              {nav.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-3 rounded-[24px] px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-white/5 text-white"
                        : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-3xl bg-zinc-900/90 text-zinc-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-6 w-full rounded-[24px] border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col lg:pl-80">
        <main className="relative flex-1 overflow-x-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(79,70,229,0.04),transparent_28%)] opacity-20" />
          <div className="relative mx-auto max-w-6xl px-6 py-6 lg:px-8 lg:py-8">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#07101c]/95 px-5 py-4 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Menu
              </button>
              <div className="text-sm font-semibold text-white">FreelanceOS</div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Sign out
              </button>
            </div>
            <FloatingPanel className="mb-8 px-5 py-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="section-label text-violet-300">Workspace</p>
                  <p className="mt-2 text-lg font-semibold text-white">Your command center is ready.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 rounded-[24px] border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-300">
                    <span className="text-violet-300">⌘K</span>
                    <span>Open command palette</span>
                  </div>
                  <div className="inline-flex items-center justify-center rounded-[24px] border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
                    Alerts
                  </div>
                </div>
              </div>
            </FloatingPanel>
            {children}
          </div>
        </main>
      </div>
      <CommandPalette />
      <OnboardingModal
        isOpen={!onboardingComplete && showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onSubmit={saveOnboardingProfile}
        isSaving={isSavingOnboarding}
      />
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-2">
          <div className="surface-strong rounded-[28px] border border-white/10 bg-[#06101e]/95 px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
            <p className="text-sm font-medium text-white">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
