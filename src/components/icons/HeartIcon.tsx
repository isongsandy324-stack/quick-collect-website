"use client";

import { forwardRef, useImperativeHandle, useCallback } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate, useReducedMotion } from "motion/react";

export const HeartIcon = forwardRef<AnimatedIconHandle, AnimatedIconProps>(
  (
    {
      size = 20,
      color = "currentColor",
      strokeWidth = 1.67,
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
        ".heart-shape",
        { scale: [1, 1.18, 0.96, 1.12, 1] },
        { duration: 0.56, ease: "easeInOut" },
      );
    }, [animate, scope, prefersReducedMotion]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      animate(".heart-shape", { scale: 1 }, { duration: 0.16 });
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
        viewBox="0 0 20 20"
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
          className="heart-shape"
          d="M15.8333 11.6667C17.075 10.45 18.3333 8.99167 18.3333 7.08333C18.3333 5.86776 17.8504 4.70197 16.9909 3.84243C16.1314 2.98289 14.9656 2.5 13.75 2.5C12.2833 2.5 11.25 2.91667 10 4.16667C8.75 2.91667 7.71667 2.5 6.25 2.5C5.03442 2.5 3.86864 2.98289 3.00909 3.84243C2.14955 4.70197 1.66667 5.86776 1.66667 7.08333C1.66667 9 2.91667 10.4583 4.16667 11.6667L10 17.5L15.8333 11.6667Z"
          style={{ transformBox: "view-box", originX: "10px", originY: "10px" }}
        />
      </motion.svg>
    );
  },
);

HeartIcon.displayName = "HeartIcon";
export default HeartIcon;
