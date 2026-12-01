"use client";

import { useState, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUp } from "lucide-react";

export const EASE_RETRO = [0.22, 1, 0.36, 1] as const;

export function SmoothMotionProvider({ children }: { children: ReactNode }) {
  const { scrollY, scrollYProgress } = useScroll();
  const [showTop, setShowTop] = useState(false);

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const shouldShow = latest > 360;
    setShowTop((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.42, ease: EASE_RETRO }}
    >
      {/* Top-edge reading progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] origin-left bg-theme-primary"
      />
      {children}

      {/* Floating Retro Back-to-Top Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            whileHover={{ y: -2 }}
            whileTap={{ y: 0 }}
            transition={{ duration: 0.24, ease: EASE_RETRO }}
            className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-1.5 border-2 border-ink bg-theme-secondary px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-theme-secondary-fg shadow-[3px_3px_0_#2A1B18] transition-colors hover:bg-theme-primary hover:text-theme-primary-fg"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            TOP
          </motion.button>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export function StaggerGrid({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: EASE_RETRO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function TactileLift({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
