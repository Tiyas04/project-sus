"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { EASE_RETRO } from "@/components/motion/MotionPrimitives";

export default function RootTemplate({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: EASE_RETRO }}
    >
      {children}
    </motion.div>
  );
}
