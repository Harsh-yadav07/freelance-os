import type { PropsWithChildren } from "react";

type FloatingPanelProps = PropsWithChildren<{
  className?: string;
}>;

export function FloatingPanel({
  children,
  className = "",
}: FloatingPanelProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-white/10 bg-[#09111f]/95 shadow-lg ring-1 ring-white/10 ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-black/10 opacity-60" />
      <div className="relative">{children}</div>
    </div>
  );
}
