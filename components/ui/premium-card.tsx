import type { PropsWithChildren } from "react";

type PremiumCardProps = PropsWithChildren<{
  className?: string;
  hoverEffect?: boolean;
}>;

export function PremiumCard({
  children,
  className = "",
  hoverEffect = true,
}: PremiumCardProps) {
  return (
    <div
      className={`rounded-[28px] border border-white/10 bg-[#09111f]/88 backdrop-blur-md shadow-[0_22px_62px_rgba(0,0,0,0.24)] ring-1 ring-white/10 transition-all duration-300 ${
        hoverEffect
          ? "hover:-translate-y-1 hover:border-white/15 hover:bg-[#0f1a33]/94 hover:shadow-[0_26px_72px_rgba(0,0,0,0.26)]"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
