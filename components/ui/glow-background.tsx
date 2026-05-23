import type { PropsWithChildren } from "react";

export function GlowBackground({
  children,
  className = "",
}: PropsWithChildren<{
  className?: string;
}>) {
  return (
    <div className={`relative min-h-screen overflow-hidden bg-[#04060f] text-white ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.05),transparent_18%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.03),transparent_18%)] opacity-55" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
