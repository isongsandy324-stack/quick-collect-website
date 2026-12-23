import type { MouseEventHandler } from "react";
import type { SVGMotionProps } from "motion/react";

export interface AnimatedIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

export interface AnimatedIconProps
  extends Omit<SVGMotionProps<SVGSVGElement>, "color" | "onClick"> {
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  className?: string;
  trigger?: "hover" | "click" | "loop" | "manual";
  filled?: boolean | "dark" | "light";
  originalColor?: boolean;
  cutoutColor?: string;
  onClick?: MouseEventHandler<SVGSVGElement>;
}
