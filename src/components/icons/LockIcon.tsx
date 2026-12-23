"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export const LockIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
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
        ".lock-shackle",
        { y: [0, -2.5, 0] },
        { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
      );
      animate(
        ".lock-body",
        { rotate: [0, -4, 4, 0] },
        { duration: 0.4, ease: "easeInOut" },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".lock-shackle", { y: 0 }, { duration: 0.16 });
      animate(".lock-body", { rotate: 0 }, { duration: 0.16 });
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
          className="lock-shackle"
          d="M7 11V7a5 5 0 0 1 10 0v4"
        />
        <motion.rect
          className="lock-body"
          width="18"
          height="11"
          x="3"
          y="11"
          rx="2"
          ry="2"
          style={{ transformBox: "view-box", originX: "12px", originY: "16px" }}
        />
      </motion.svg>
    );
  },
);

LockIcon.displayName = "LockIcon";
export default LockIcon;
