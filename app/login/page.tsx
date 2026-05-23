"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<"success" | "error">("error");
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        router.push("/dashboard");
      }
    };

    checkSession();
  }, [router]);

  const passwordMinLength = password.length >= 6;
  const passwordHasUpperCase = /[A-Z]/.test(password);
  const passwordHasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const passwordValid = passwordMinLength && passwordHasUpperCase && passwordHasSpecialChar;

  const canSubmit = email.trim().length > 0 && password.trim().length > 0;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      setFeedbackType("error");
      setFeedback("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      if (isSignUp) {
        if (!passwordValid) {
          throw new Error(
            "Password must be at least 6 characters long and include one uppercase letter and one special character."
          );
        }

        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setFeedbackType("success");
        setFeedback("Check your email for confirmation link.");
        setEmail("");
        setPassword("");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      console.error("Auth error:", err);
      setFeedbackType("error");
      if (err instanceof Error) {
        setFeedback(err.message);
      } else {
        setFeedback("An unexpected error occurred. Check the browser console for details.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#03050d] px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.05),transparent_16%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.03),transparent_18%)] opacity-65" />

      <main className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
        <section className="rounded-[36px] border border-white/10 bg-[#08111f]/95 p-10 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10 backdrop-blur-md">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.28em] text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-300" />
            FreelanceOS
          </div>
          <div className="mt-8">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/90">Cinematic, quiet workspace</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Sign in to continue
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
              Run your freelance business without losing track of clients, deadlines, or conversations.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[28px] border border-white/10 bg-[#06111d]/90 p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Command flow</p>
              <p className="mt-3 text-base font-semibold text-white">Instant access to the tools you need.</p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-[#06111d]/90 p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Client focus</p>
              <p className="mt-3 text-base font-semibold text-white">Keep every relationship visible in one panel.</p>
            </div>
          </div>

          <div className="mt-10 rounded-[32px] border border-white/10 bg-[#08131f]/95 p-6 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Dashboard preview</p>
            <div className="mt-4 grid gap-4">
              <div className="rounded-[28px] bg-[#06101a]/95 p-4 text-sm text-zinc-300 ring-1 ring-white/10">
                <p className="text-white">Active client streak</p>
                <p className="mt-2 text-3xl font-semibold text-white">14</p>
              </div>
              <div className="rounded-[28px] bg-[#06101a]/95 p-4 text-sm text-zinc-300 ring-1 ring-white/10">
                <p className="text-white">Next follow-up</p>
                <p className="mt-2 text-lg font-semibold text-white">Today</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[36px] border border-white/10 bg-[#07111f]/95 p-8 shadow-[0_28px_72px_rgba(0,0,0,0.24)] ring-1 ring-white/10 backdrop-blur-md">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/90">Secure access</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Sign in to continue</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400">
              A compact sign-in panel built for focus, speed, and secure client work.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleAuth}>
            <div className="space-y-3">
              <label htmlFor="email" className="text-sm font-medium text-zinc-300">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                placeholder="you@studio.com"
              />
            </div>

            <div className="space-y-3">
              <label htmlFor="password" className="text-sm font-medium text-zinc-300">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-sm font-medium text-zinc-500 transition hover:text-zinc-300"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-[24px] px-4 py-3 text-sm ${
                  feedbackType === "success"
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-rose-500/10 text-rose-300"
                }`}
              >
                {feedback}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !canSubmit}
              className="btn-primary w-full rounded-[24px] px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Processing…" : isSignUp ? "Create account" : "Sign in"}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-zinc-500">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setFeedback(null);
                }}
                className="text-zinc-400 transition hover:text-zinc-200"
              >
                {isSignUp ? "Already registered? Sign in" : "New here? Create an account"}
              </button>
              <span className="text-xs uppercase tracking-[0.28em] text-zinc-600">Secure access only</span>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
