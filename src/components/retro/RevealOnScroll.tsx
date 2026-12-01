"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
}: RevealOnScrollProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.48,
        delay: delayMs / 1000,
        ease: EASE_RETRO,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
