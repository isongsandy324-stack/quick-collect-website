"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export type HeadphonesIconProps = AnimatedIconProps;

export const HeadphonesIcon = forwardRef<
  AnimatedIconHandle,
  HeadphonesIconProps
>(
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
      await Promise.all([
        animate(
          ".headphones-rig",
          {
            x: [0, -1, 1, -0.3, 0],
            y: [0, 0.4, 0.4, -0.8, 0],
            rotate: [0, -6, 6, -2, 0],
          },
          { duration: 0.72, ease: "easeInOut", times: [0, 0.28, 0.6, 0.84, 1] },
        ),
        animate(
          ".headphones-cup-l",
          { rotate: [0, 7, -3, 4, 0], scaleX: [1, 1.1, 0.97, 1.05, 1] },
          { duration: 0.72, ease: "easeInOut", times: [0, 0.26, 0.58, 0.82, 1] },
        ),
        animate(
          ".headphones-cup-r",
          { rotate: [0, 3, -7, -4, 0], scaleX: [1, 0.97, 1.1, 1.05, 1] },
          { duration: 0.72, ease: "easeInOut", times: [0, 0.26, 0.58, 0.82, 1] },
        ),
      ]);
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(
        ".headphones-rig",
        { x: 0, y: 0, rotate: 0 },
        { type: "spring", stiffness: 360, damping: 24, mass: 0.5 },
      );
      animate(
        ".headphones-cup-l, .headphones-cup-r",
        { rotate: 0, scaleX: 1, scaleY: 1 },
        { type: "spring", stiffness: 380, damping: 22, mass: 0.5 },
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
          className="headphones-rig"
          style={{
            transformBox: "view-box",
            originX: "12px",
            originY: "12px",
            willChange: "transform",
          }}
        >
          <path
            d="M 4 13 V 11 A 8 8 0 0 1 20 11 V 13"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <motion.g
            className="headphones-cup-l"
            style={{
              transformBox: "view-box",
              originX: "4px",
              originY: "13px",
              willChange: "transform",
            }}
          >
            <rect
              x="2"
              y="13"
              width="4.5"
              height="7"
              rx="2"
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
            />
            <line x1="8.2" y1="14.5" x2="8.2" y2="18.5" stroke={color} />
          </motion.g>
          <motion.g
            className="headphones-cup-r"
            style={{
              transformBox: "view-box",
              originX: "20px",
              originY: "13px",
              willChange: "transform",
            }}
          >
            <rect
              x="17.5"
              y="13"
              width="4.5"
              height="7"
              rx="2"
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
            />
            <line x1="15.8" y1="14.5" x2="15.8" y2="18.5" stroke={color} />
          </motion.g>
        </motion.g>
      </motion.svg>
    );
  },
);

HeadphonesIcon.displayName = "HeadphonesIcon";
export default HeadphonesIcon;
