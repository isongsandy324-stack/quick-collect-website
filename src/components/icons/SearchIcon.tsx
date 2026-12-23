"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export type SearchIconProps = AnimatedIconProps;

export const SearchIcon = forwardRef<AnimatedIconHandle, SearchIconProps>(
  (
    {
      size = 16,
      color = "currentColor",
      strokeWidth = 1.75,
      className = "",
      trigger = "hover",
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

    const start = useCallback(async () => {
      if (!scope.current || prefersReducedMotion) return;
      await animate(
        scope.current,
        {
          x: [0, -1.2, 1.6, -0.4, 0],
          y: [0, -1.6, -0.8, 0.8, 0],
          rotate: [0, -12, 8, -3, 0],
          scale: [1, 1.06, 1.1, 1.03, 1],
        },
        { duration: 0.65, ease: "easeInOut", times: [0, 0.28, 0.6, 0.84, 1] },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(
        scope.current,
        { x: 0, y: 0, rotate: 0, scale: 1 },
        { type: "spring", stiffness: 280, damping: 22, mass: 0.6 },
      );
    }, [animate, scope]);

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
        style={{
          transformOrigin: "75% 75%",
          willChange: "transform",
          overflow: "visible",
        }}
        onHoverStart={trigger === "hover" ? start : undefined}
        onHoverEnd={trigger === "hover" ? stop : undefined}
        onClick={(e: React.MouseEvent<SVGSVGElement>) => {
          if (trigger === "click") start();
          onClick?.(e);
        }}
        aria-hidden="true"
        {...props}
      >
        <circle cx="11" cy="11" r="8" stroke={color} strokeWidth={strokeWidth} />
        <path d="m21 21-4.3-4.3" />
      </motion.svg>
    );
  },
);

SearchIcon.displayName = "SearchIcon";
export default SearchIcon;
