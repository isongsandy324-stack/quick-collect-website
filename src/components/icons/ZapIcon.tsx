"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export type ZapIconProps = AnimatedIconProps;

export const ZapIcon = forwardRef<AnimatedIconHandle, ZapIconProps>(
  (
    {
      size = 18,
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
        ".zap-bolt",
        { x: [0, -0.8, 0.8, -0.5, 0], y: [0, -1.2, -0.4, -1.5, -0.8], scale: [1, 0.94, 0.96] },
        { duration: 0.14, ease: "linear" },
      );
      animate(
        ".zap-bolt",
        {
          y: [-0.8, 3, -1, 0],
          x: [0, 1, -0.5, 0],
          scale: [0.96, 1.12, 0.98, 1],
        },
        { duration: 0.44, times: [0, 0.25, 0.65, 1], ease: [0.16, 1, 0.3, 1] },
      );
      animate(
        ".zap-sparks",
        { opacity: [0, 1, 0], scale: [0.6, 1.3, 1.4] },
        { duration: 0.36, delay: 0.04, ease: "easeOut" },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".zap-bolt", { y: 0, x: 0, scale: 1 }, { duration: 0.18, ease: "easeOut" });
      animate(".zap-sparks", { opacity: 0, scale: 0.8 }, { duration: 0.18, ease: "easeOut" });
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
        <motion.polygon
          className="zap-bolt"
          points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"
          fill="none"
          stroke={color}
          style={{ transformBox: "view-box", originX: "12px", originY: "12px" }}
        />
        <motion.g
          className="zap-sparks"
          initial={{ opacity: 0, scale: 0.8 }}
          style={{ transformBox: "view-box", originX: "11px", originY: "22px" }}
        >
          <circle cx="11" cy="22" r="1" fill={color} />
          <line x1="7" y1="21" x2="5" y2="22" strokeWidth={1.5} />
          <line x1="15" y1="21" x2="17" y2="22" strokeWidth={1.5} />
        </motion.g>
      </motion.svg>
    );
  },
);

ZapIcon.displayName = "ZapIcon";
export default ZapIcon;
