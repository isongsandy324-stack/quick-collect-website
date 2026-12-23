"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export type CloseIconProps = AnimatedIconProps;

export const CloseIcon = forwardRef<AnimatedIconHandle, CloseIconProps>(
  (
    {
      size = 15,
      color = "currentColor",
      strokeWidth = 1.85,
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
        ".close-assembly",
        { rotate: [0, -14, 102, 88, 90], scale: [1, 0.9, 1.1, 0.98, 1] },
        { duration: 0.6, ease: "easeInOut", times: [0, 0.18, 0.62, 0.85, 1] },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(
        ".close-assembly",
        { rotate: 0, scale: 1 },
        { type: "spring", stiffness: 380, damping: 24, mass: 0.5 },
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
        <motion.g
          className="close-assembly"
          style={{
            transformBox: "view-box",
            originX: "12px",
            originY: "12px",
            willChange: "transform",
          }}
        >
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="6" y1="18" x2="18" y2="6" />
        </motion.g>
      </motion.svg>
    );
  },
);

CloseIcon.displayName = "CloseIcon";
export default CloseIcon;
