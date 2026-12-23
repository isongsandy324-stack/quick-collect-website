"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export const ShieldCheckIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  (
    {
      size = 20,
      color = "currentColor",
      strokeWidth = 1.8,
      className = "",
      trigger = "manual",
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
        ".shield-body",
        { scale: [1, 1.08, 0.97, 1] },
        { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
      );
      animate(
        ".shield-check",
        { pathLength: [0, 1], opacity: [0.4, 1] },
        { duration: 0.38, ease: "easeOut" },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".shield-body", { scale: 1 }, { duration: 0.16 });
      animate(".shield-check", { pathLength: 1, opacity: 1 }, { duration: 0.16 });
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
        onHoverStart={trigger === "hover" ? start : undefined}
        onHoverEnd={trigger === "hover" ? stop : undefined}
        onClick={(e: React.MouseEvent<SVGSVGElement>) => {
          if (trigger === "click") start();
          onClick?.(e);
        }}
        aria-hidden="true"
        {...props}
      >
        <motion.path
          className="shield-body"
          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
          style={{ transformBox: "view-box", originX: "12px", originY: "12px" }}
        />
        <motion.path
          className="shield-check"
          d="m9 12 2 2 4-4"
        />
      </motion.svg>
    );
  },
);

ShieldCheckIcon.displayName = "ShieldCheckIcon";
export default ShieldCheckIcon;
