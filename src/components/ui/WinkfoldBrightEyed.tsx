"use client";

import { useEffect, useId, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { cn } from "@/lib/utils";

export interface WinkfoldBrightEyedProps {
  className?: string;
}

/**
 * Quick Collect Branded Winkfold Avatar — blocks/bright-eyed (Figma 415:910)
 * - 90×90 squircle (#FC4E04 block, #FAFAFA sclera, #111319 pupils & smile)
 * - Interactive cursor eye-tracking gated by useCenterViewportTrigger()
 * - Clean static fallback under prefers-reduced-motion
 */
export function WinkfoldBrightEyed({ className }: WinkfoldBrightEyedProps) {
  const clipId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { ref: triggerRef, shouldAnimate, prefersReducedMotion } =
    useCenterViewportTrigger<HTMLDivElement>();

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);

  const springX = useSpring(targetX, { stiffness: 260, damping: 24, mass: 0.5 });
  const springY = useSpring(targetY, { stiffness: 260, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (!shouldAnimate || prefersReducedMotion) {
      targetX.set(0);
      targetY.set(0);
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const clampedNorm = Math.min(1, dist / 340);

      targetX.set((dx / dist) * clampedNorm * 6);
      targetY.set((dy / dist) * clampedNorm * 5);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [shouldAnimate, prefersReducedMotion, targetX, targetY]);

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        triggerRef.current = node;
      }}
      className={cn(
        "relative size-[90px] shrink-0 overflow-hidden rounded-[22px] border-[1.5px] border-white/16",
        className,
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 200 200"
        width={90}
        height={90}
        fill="none"
        role="img"
        aria-label="FastMoney"
        className="block size-full"
      >
        <title>FastMoney</title>
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="200" height="200" rx="48" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="200" height="200" fill="#FC4E04" />
          <motion.g
            animate={
              shouldAnimate
                ? { y: [0, -3, 0], rotate: [0, 1.2, 0] }
                : { y: 0, rotate: 0 }
            }
            transition={
              shouldAnimate
                ? { repeat: Infinity, duration: 3.4, ease: "easeInOut" }
                : { duration: 0.2 }
            }
            style={{ transformOrigin: "100px 150px" }}
          >
            {/* Left Eye */}
            <rect x="20" y="58" width="66" height="66" rx="13" fill="#FAFAFA" />
            <motion.rect
              x="27"
              y="67"
              width="52"
              height="50"
              rx="8"
              fill="#111319"
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: springX, y: springY }
              }
            />

            {/* Right Eye */}
            <rect x="102" y="44" width="78" height="78" rx="15" fill="#FAFAFA" />
            <motion.rect
              x="111"
              y="54"
              width="60"
              height="58"
              rx="9"
              fill="#111319"
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: springX, y: springY }
              }
            />

            {/* Smile */}
            <path
              d="M 66 150 Q 104 180 138 144"
              fill="none"
              stroke="#111319"
              strokeWidth="15"
              strokeLinecap="butt"
            />
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
