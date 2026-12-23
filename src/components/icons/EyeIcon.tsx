"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export const EyeIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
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
        ".eye-outline",
        { scaleY: [1, 0.15, 1] },
        { duration: 0.36, ease: "easeInOut" },
      );
      animate(
        ".eye-pupil",
        { x: [0, 1.5, -1.5, 0] },
        { duration: 0.48, delay: 0.12, ease: "easeInOut" },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".eye-outline", { scaleY: 1 }, { duration: 0.16 });
      animate(".eye-pupil", { x: 0 }, { duration: 0.16 });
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
          className="eye-outline"
          d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
          style={{ transformBox: "view-box", originX: "12px", originY: "12px" }}
        />
        <motion.circle
          className="eye-pupil"
          cx="12"
          cy="12"
          r="3"
        />
      </motion.svg>
    );
  },
);

EyeIcon.displayName = "EyeIcon";
export default EyeIcon;
