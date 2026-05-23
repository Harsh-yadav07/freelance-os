import { AnimatePresence, motion } from "framer-motion";
import type { PropsWithChildren } from "react";

type CommandOverlayProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  className?: string;
}>;

export function CommandOverlay({
  visible,
  onClose,
  children,
  className = "",
}: CommandOverlayProps) {
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
        >
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={`relative z-10 w-full max-w-3xl rounded-[32px] border border-white/10 bg-[#07101c]/95 p-6 shadow-[0_40px_140px_rgba(0,0,0,0.5)] ring-1 ring-white/10 ${className}`}
          >
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
