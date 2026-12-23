"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export interface VolumeIconProps extends AnimatedIconProps {
  isMuted?: boolean;
}

export const VolumeIcon = forwardRef<AnimatedIconHandle, VolumeIconProps>(
  (
    {
      size = 18,
      color = "currentColor",
      strokeWidth = 1.75,
      className = "",
      trigger = "hover",
      isMuted = false,
      filled: _filled = false,
      originalColor: _originalColor = false,
      cutoutColor: _cutoutColor,
      onClick,
      ...props
    },
    ref,
  ) => {
    const [scope, animate] = useAnimate();
    const prefersReducedMotion = useReducedMotion();

    const start = useCallback(() => {
      if (!scope.current || prefersReducedMotion) return;
      animate(
        ".volume-cone",
        { x: [0, -1.5, 0.4, 0], scale: [1, 0.96, 1.02, 1] },
        { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
      );
      if (!isMuted) {
        animate(
          ".volume-wave-inner",
          { x: [0, 1.4, 0], opacity: [0.6, 1, 0.75, 1] },
          { duration: 0.46, delay: 0.04, ease: "easeOut" },
        );
        animate(
          ".volume-wave-outer",
          { x: [0, 2.2, 0], opacity: [0.4, 1, 0.55, 1] },
          { duration: 0.52, delay: 0.09, ease: "easeOut" },
        );
      }
    }, [animate, scope, prefersReducedMotion, isMuted]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".volume-cone", { x: 0, scale: 1 }, { duration: 0.18 });
      if (!isMuted) {
        animate(
          ".volume-wave-inner, .volume-wave-outer",
          { x: 0, opacity: 1 },
          { duration: 0.18 },
        );
      }
    }, [animate, scope, isMuted]);

    useImperativeHandle(ref, () => ({
      startAnimation: start,
      stopAnimation: stop,
    }));

    return (
      <motion.svg
        ref={scope}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`inline-block select-none ${className}`}
        onHoverStart={trigger === "hover" ? start : undefined}
        onHoverEnd={trigger === "hover" ? stop : undefined}
        onClick={(e: React.MouseEvent<SVGSVGElement>) => {
          if (trigger === "click") start();
          onClick?.(e);
        }}
        style={{ overflow: "visible" }}
        aria-hidden="true"
        {...props}
      >
        <motion.polygon
          className="volume-cone"
          points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"
          style={{ transformBox: "view-box", originX: "6px", originY: "12px" }}
        />
        {isMuted ? (
          <>
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </>
        ) : (
          <>
            <motion.path
              className="volume-wave-inner"
              d="M15.54 8.46a5 5 0 0 1 0 7.07"
            />
            <motion.path
              className="volume-wave-outer"
              d="M19.07 4.93a10 10 0 0 1 0 14.14"
            />
          </>
        )}
      </motion.svg>
    );
  },
);

VolumeIcon.displayName = "VolumeIcon";
export default VolumeIcon;
