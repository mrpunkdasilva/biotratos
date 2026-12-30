"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, prefersReducedMotion } from "@opalacorp/ametista";

interface ParallaxBoxProps {
  children: ReactNode;
  /** Positive moves down while scrolling down; negative moves up (depth). */
  speed?: number;
  /** Maximum vertical pixel offset clamped in both directions. */
  maxOffset?: number;
  className?: string;
}

/**
 * GPU-composited scroll parallax wrapper using translate3d only.
 * Automatically disables motion when `prefers-reduced-motion: reduce` is active.
 */
export function ParallaxBox({
  children,
  speed = -0.08,
  maxOffset = 48,
  className = "",
}: ParallaxBoxProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;

    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const delta = elementCenter - viewportCenter;
      const next = Math.max(-maxOffset, Math.min(maxOffset, delta * speed));
      setOffsetY(Number(next.toFixed(1)));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [speed, maxOffset]);

  return (
    <Box
      ref={ref}
      className={`will-change-transform ${className}`}
      style={{ transform: `translate3d(0, ${offsetY}px, 0)` }}
    >
      {children}
    </Box>
  );
}

interface RevealOnScrollProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Smooth scroll-triggered reveal using compositor-only opacity + transform.
 * Renders immediately visible in SSR/tests without IntersectionObserver or
 * when `prefers-reduced-motion: reduce` is enabled.
 */
export function RevealOnScroll({
  children,
  delayMs = 0,
  className = "",
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      prefersReducedMotion()
    ) {
      return;
    }

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      return;
    }

    setVisible(false);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-out will-change-[opacity,transform] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </Box>
  );
}

/**
 * Ultra-slim GPU-composited reading progress bar anchored at the top edge.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;

    let rafId = 0;

    const update = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      const next = Math.max(0, Math.min(1, window.scrollY / scrollable));
      setProgress(Number(next.toFixed(4)));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <Box
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-am-primary transition-transform duration-75"
      style={{ transform: `scaleX(${progress})` }}
    />
  );
}
