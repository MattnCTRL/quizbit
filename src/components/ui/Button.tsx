"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { sfx } from "@/lib/sound";

type Variant = "primary" | "outline" | "ghost";

export default function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
  full = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  disabled?: boolean;
  full?: boolean;
}) {
  const base =
    "relative inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all select-none disabled:opacity-40 disabled:pointer-events-none";
  const variants: Record<Variant, string> = {
    primary:
      "px-7 py-3.5 text-base text-[#0a0a14] shadow-glow bg-gradient-to-r from-violet via-cyan to-magenta bg-[length:200%_auto] hover:bg-[position:100%] hover:shadow-[0_0_44px_-6px_rgba(34,211,238,0.7)]",
    outline:
      "px-6 py-3 text-base border border-white/15 bg-white/5 text-ink hover:bg-white/10 hover:border-white/30",
    ghost: "px-4 py-2 text-sm text-muted hover:text-ink",
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: disabled ? 0 : -2 }}
      type="button"
      disabled={disabled}
      onClick={() => {
        sfx.unlock();
        sfx.play("click");
        onClick?.();
      }}
      className={`${base} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
    >
      {children}
    </motion.button>
  );
}
