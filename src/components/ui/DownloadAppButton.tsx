"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface DownloadAppButtonProps {
  label?: string;
  showArrow?: boolean;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
}

/**
 * Primary Brand Pill CTA ("Download App" / "Download the App")
 * - Normal state: #FC4E04 with crisp #FFFFFF text
 * - Creative hover: gentle underdamped spring bounce, warm ember glow,
 *   diagonal specular light sheen, and exact Figma arrow-circle-right nudge.
 */
export function DownloadAppButton({
  label = "Download App",
  showArrow = false,
  onClick,
  className,
  type = "button",
}: DownloadAppButtonProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: -2.5, scale: 1.035 }
      }
      whileTap={
        prefersReducedMotion
          ? undefined
          : { scale: 0.96, y: 0 }
      }
      transition={{
        type: "spring",
        stiffness: 420,
        damping: 13,
        mass: 0.7,
      }}
      className={cn(
        "group relative inline-flex cursor-pointer items-center justify-center gap-[8px] overflow-hidden rounded-full bg-[#FC4E04] text-white transition-[background-color,box-shadow] duration-200 hover:bg-[#E04300] hover:shadow-[0_10px_28px_-6px_rgba(252,78,4,0.55)]",
        className,
      )}
    >
      {/* Diagonal Specular Sheen on Hover */}
      {!prefersReducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%] -skew-x-12 bg-gradient-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[240%]"
        />
      )}

      <span className="relative z-10 whitespace-nowrap">{label}</span>

      {showArrow && (
        <Image
          src="/icons/arrow-circle-right-light.svg"
          alt=""
          width={20}
          height={20}
          aria-hidden="true"
          className={cn(
            "relative z-10 size-[20px] shrink-0",
            !prefersReducedMotion &&
              "transition-transform duration-300 ease-out group-hover:translate-x-1",
          )}
          unoptimized
        />
      )}
    </motion.button>
  );
}
