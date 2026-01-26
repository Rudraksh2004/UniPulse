"use client";

import { motion } from "framer-motion";

export default function Logo() {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="relative cursor-pointer select-none"
    >
      {/* Glow */}
      <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 rounded-xl blur-lg opacity-30 animate-pulse" />

      {/* Text */}
      <h1 className="relative text-xl font-bold bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
        UniPulse
      </h1>
    </motion.div>
  );
}
