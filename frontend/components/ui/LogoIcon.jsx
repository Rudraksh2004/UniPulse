"use client";

import { motion } from "framer-motion";

export default function LogoIcon({ size = 36 }) {
  return (
    <motion.div
      whileHover={{ rotate: -2, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="relative"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Background */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          className="fill-[url(#grad)]"
        />

        {/* Pulse line */}
        <path
          d="M10 34 L20 34 L26 22 L34 46 L40 30 L54 30"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Gradient */}
        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}
