"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export type ArrowRightNudgeIconProps = AnimatedIconProps;

export const ArrowRightNudgeIcon = forwardRef<
  AnimatedIconHandle,
  ArrowRightNudgeIconProps
>(
  (
    {
      size = 20,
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
        ".arr-head, .arr-shaft",
        { x: [0, 8, -8, 0], opacity: [1, 0, 0, 1] },
        { duration: 0.56, ease: "easeInOut", times: [0, 0.45, 0.47, 1] },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".arr-head, .arr-shaft", { x: 0, opacity: 1 }, { duration: 0.18 });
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
        style={{ overflow: "visible" }}
        aria-hidden="true"
        {...props}
      >
        <motion.line
          className="arr-shaft"
          x1="4.5"
          y1="12"
          x2="18.5"
          y2="12"
          stroke={color}
          style={{ willChange: "transform" }}
        />
        <motion.polyline
          className="arr-head"
          points="13.2 6.5 19 12 13.2 17.5"
          stroke={color}
          fill="none"
          style={{ willChange: "transform" }}
        />
      </motion.svg>
    );
  },
);

ArrowRightNudgeIcon.displayName = "ArrowRightNudgeIcon";
export default ArrowRightNudgeIcon;
