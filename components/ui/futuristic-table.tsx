import type { PropsWithChildren, ReactNode } from "react";

type FuturisticTableProps = PropsWithChildren<{
  title?: string;
  toolbar?: ReactNode;
  className?: string;
}>;

export function FuturisticTable({
  children,
  title,
  toolbar,
  className = "",
}: FuturisticTableProps) {
  return (
    <section
      className={`rounded-[28px] border border-white/10 bg-[#07101c]/90 shadow-[0_28px_100px_rgba(0,0,0,0.24)] ring-1 ring-white/10 overflow-hidden ${className}`}
    >
      {(title || toolbar) && (
        <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          {title ? (
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-violet-300/90">{title}</p>
            </div>
          ) : null}

          {toolbar ? <div className="flex flex-wrap items-center gap-3">{toolbar}</div> : null}
        </div>
      )}
      <div className="p-0">{children}</div>
    </section>
  );
}
