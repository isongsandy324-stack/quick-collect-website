"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { useTactileSound } from "@/hooks/useTactileSound";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

export interface WinkfoldBeamingStampProps {
  className?: string;
}

/**
 * Quick Collect Branded Winkfold Avatar — stamps/beaming (Figma 672:1760)
 * - Exact 104x104 perforated stamp silhouette from assets/qc-winkfold-stamp.svg
 *   (#FC4E04 fill, #100E18 corner halftone dots, #000000 beaming face)
 * - Center-viewport motion trigger + subtle cursor gaze + tactile hover/press wink
 * - Clean static fallback under prefers-reduced-motion
 */
export function WinkfoldBeamingStamp({ className }: WinkfoldBeamingStampProps) {
  const shapeId = useId();
  const clipId = useId();
  const containerRef = useRef<HTMLButtonElement | null>(null);
  const { ref: triggerRef, shouldAnimate, prefersReducedMotion } =
    useCenterViewportTrigger<HTMLButtonElement>();
  const { playTap } = useTactileSound();

  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const gazeX = useMotionValue(0);
  const gazeY = useMotionValue(0);
  const springX = useSpring(gazeX, { stiffness: 240, damping: 24, mass: 0.5 });
  const springY = useSpring(gazeY, { stiffness: 240, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (!shouldAnimate || prefersReducedMotion) {
      gazeX.set(0);
      gazeY.set(0);
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const norm = Math.min(1, dist / 360);

      gazeX.set((dx / dist) * norm * 4.5);
      gazeY.set((dy / dist) * norm * 3.5);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [shouldAnimate, prefersReducedMotion, gazeX, gazeY]);

  const animateBeaming = shouldAnimate && !prefersReducedMotion && !isPressed;

  return (
    <motion.button
      ref={(node) => {
        containerRef.current = node;
        triggerRef.current = node;
      }}
      type="button"
      aria-label="Quick Collect beaming stamp mascot"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onPointerDown={() => {
        playTap();
        setIsPressed(true);
      }}
      onPointerUp={() => setIsPressed(false)}
      onBlur={() => setIsPressed(false)}
      whileHover={
        prefersReducedMotion ? undefined : { y: -4, scale: 1.06, rotate: -2 }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.94, rotate: 1.5 }}
      transition={qcSpring.snappy}
      className={cn(
        "relative inline-flex size-[104px] shrink-0 cursor-pointer items-center justify-center rounded-[26px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FC4E04]",
        className,
      )}
      style={{
        filter:
          "drop-shadow(0 12px 28px rgba(252, 78, 4, 0.36)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.45))",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 128 128"
        width={104}
        height={104}
        fill="none"
        aria-hidden="true"
        className="block size-full"
      >
        <defs>
          <path
            id={shapeId}
            d="M30 0H98Q128 0 128 30V98Q128 128 98 128L94.4 128A6.4 6.8 0 0 0 81.6 128L70.4 128A6.4 6.8 0 0 0 57.6 128L46.4 128A6.4 6.8 0 0 0 33.6 128H30Q0 128 0 98V30Q0 0 30 0Z"
          />
          <clipPath id={clipId}>
            <use href={`#${shapeId}`} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <rect width="128" height="128" fill="#FC4E04" />

          {/* Corner halftone texture */}
          <g fill="#100E18" opacity="0.6">
            <path
              d="M92.5 94a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M102.5 94a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0"
              opacity="0.094"
            />
            <path
              d="M77 102a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M87 102a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M97 102a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M107 102a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"
              opacity="0.157"
            />
            <path
              d="M91.5 110a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M101.5 110a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"
              opacity="0.216"
            />
          </g>

          {/* Interactive Beaming Face */}
          <motion.g
            fill="#000000"
            style={
              prefersReducedMotion
                ? undefined
                : { x: springX, y: springY }
            }
          >
            {/* Eyes (open beaming arches vs happy pressed squeeze) */}
            <motion.g
              animate={
                isPressed
                  ? { opacity: 0, y: 2 }
                  : animateBeaming
                    ? {
                        opacity: 1,
                        y: isHovered ? -3 : [0, 0, -4, 0, -4, 0, 0],
                      }
                    : { opacity: 1, y: 0 }
              }
              transition={
                isPressed || isHovered
                  ? { duration: 0.14 }
                  : {
                      duration: 3.8,
                      repeat: Infinity,
                      times: [0, 0.17, 0.22, 0.29, 0.36, 0.43, 1],
                      ease: "easeInOut",
                    }
              }
            >
              <path d="M20 40H28V32H52V40H60V56H44V48H36V56H20ZM68 40H76V32H100V40H108V56H92V48H84V56H68Z" />
            </motion.g>

            {/* Pressed eyelids */}
            <motion.g
              animate={{ opacity: isPressed ? 1 : 0 }}
              transition={{ duration: 0.1 }}
            >
              <rect x="20" y="44" width="40" height="8" />
              <rect x="68" y="44" width="40" height="8" />
            </motion.g>

            {/* Beaming Smile */}
            <motion.g
              animate={
                isPressed
                  ? { y: 2, scaleY: 0.9 }
                  : animateBeaming
                    ? {
                        y: isHovered ? -2 : [0, 0, -3, 0, -3, 0, 0],
                        scaleY: 1,
                      }
                    : { y: 0, scaleY: 1 }
              }
              transition={
                isPressed || isHovered
                  ? { duration: 0.14 }
                  : {
                      duration: 3.8,
                      repeat: Infinity,
                      times: [0, 0.21, 0.26, 0.33, 0.4, 0.47, 1],
                      ease: "easeInOut",
                    }
              }
              style={{ transformOrigin: "64px 76px" }}
            >
              <path d="M24 64H40V72H88V64H104V80H96V88H32V80H24Z" />
            </motion.g>
          </motion.g>
        </g>
      </svg>
    </motion.button>
  );
}
