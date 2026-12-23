import Image from "next/image";
import { cn } from "@/lib/utils";

export interface CircularFlagProps {
  src: string;
  alt: string;
  size?: number;
  className?: string;
}

/**
 * Quick Collect Circular Country Flag Atom
 * Strictly circular with mandatory 1px inner border/flag-hairline per DESIGN_SYSTEM.md.
 */
export function CircularFlag({
  src,
  alt,
  size = 28,
  className,
}: CircularFlagProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-full",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={alt}
        width={size}
        height={size}
        className="size-full object-cover"
        unoptimized
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          boxShadow: "inset 0 0 0 1px var(--qc-color-border-flag-hairline)",
        }}
      />
    </span>
  );
}
