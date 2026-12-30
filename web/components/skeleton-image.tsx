"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

type ImageLoadStatus = "loading" | "loaded" | "failed";

interface LoadedSkeletonImageProps extends Omit<SkeletonImageProps, "src"> {
  src: string;
}

function LoadedSkeletonImage({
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
}: LoadedSkeletonImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<ImageLoadStatus>("loading");

  const syncFromElement = useCallback((el: HTMLImageElement | null) => {
    if (!el || !el.complete) return;
    setStatus(el.naturalWidth > 0 ? "loaded" : "failed");
  }, []);

  const setRefs = useCallback(
    (el: HTMLImageElement | null) => {
      imgRef.current = el;
      syncFromElement(el);
    },
    [syncFromElement],
  );

  useEffect(() => {
    syncFromElement(imgRef.current);
  }, [src, syncFromElement]);

  const failed = status === "failed";
  const showSkeleton = status === "loading" && !priority;
  const resolvedDecoding = decoding ?? (priority ? "sync" : "async");

  return (
    <Box
      className={`relative overflow-hidden bg-am-surface-muted ${roundedClassName} ${containerClassName}`}
    >
      {failed || showSkeleton ? (
        <Box
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-am-surface-muted ${
            status === "loading" ? "animate-pulse" : ""
          }`}
        >
          <ImageIcon className="size-8 text-am-muted/45" strokeWidth={1.5} />
        </Box>
      ) : null}

      {!failed ? (
        <Img
          ref={setRefs}
          src={src}
          alt={alt}
          width={width}
          height={height}
          fit={fit}
          loading="eager"
          fetchPriority={priority ? "high" : undefined}
          decoding={resolvedDecoding}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
          className={`relative z-10 block size-full ${className}`}
        />
      ) : null}
    </Box>
  );
}

/**
 * Displays a subtle placeholder while images load and a fallback icon when
 * the image URL is missing or fails to load, using only Ametista primitives.
 */
export function SkeletonImage({
  src,
  containerClassName = "",
  roundedClassName = "rounded-xl",
  ...props
}: SkeletonImageProps) {
  const validSrc = src && src.trim().length > 0 ? src : null;

  if (!validSrc) {
    return (
      <Box
        className={`relative overflow-hidden bg-am-surface-muted ${roundedClassName} ${containerClassName}`}
      >
        <Box
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-am-surface-muted"
        >
          <ImageIcon className="size-8 text-am-muted/45" strokeWidth={1.5} />
        </Box>
      </Box>
    );
  }

  return (
    <LoadedSkeletonImage
      key={validSrc}
      src={validSrc}
      containerClassName={containerClassName}
      roundedClassName={roundedClassName}
      {...props}
    />
  );
}
