"use client";

import { Box, Img } from "@opalacorp/ametista";
import { ImageIcon } from "lucide-react";

interface SkeletonImageProps {
  src?: string | null;
  alt: string;
  fit?: "contain" | "cover";
  className?: string;
  containerClassName?: string;
  roundedClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  decoding?: "async" | "sync" | "auto";
}

/**
 * Thin adapter over `@opalacorp/ametista` `Img` (v0.2.0+), which now handles
 * eager skeleton loading, cached `complete && naturalWidth > 0` detection, and
 * ReactNode fallback natively.
 */
export function SkeletonImage({
  src,
  alt,
  fit = "contain",
  className = "",
  containerClassName = "",
  roundedClassName = "rounded-xl",
  priority = false,
  width,
  height,
  decoding,
}: SkeletonImageProps) {
  const normalizedSrc = src?.trim() || undefined;
  const resolvedDecoding = decoding ?? (priority ? "sync" : "async");

  return (
    <Box
      className={`relative overflow-hidden bg-am-surface-muted ${roundedClassName} ${containerClassName}`}
    >
      <Img
        src={normalizedSrc}
        alt={alt}
        width={width}
        height={height}
        fit={fit}
        skeleton={!priority}
        loading="eager"
        fetchPriority={priority ? "high" : undefined}
        decoding={resolvedDecoding}
        fallback={
          <Box
            aria-hidden="true"
            className="flex size-full items-center justify-center bg-am-surface-muted"
          >
            <ImageIcon className="size-8 text-am-muted/45" strokeWidth={1.5} />
          </Box>
        }
        wrapperClassName="size-full"
        className={`block size-full ${className}`}
      />
    </Box>
  );
}
