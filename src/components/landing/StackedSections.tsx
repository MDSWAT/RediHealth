"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { COMFORT_CHANGE_EVENT } from "@/lib/comfort-preferences";
import styles from "./StackedSections.module.css";

/** One sheet of the landing stack. Server Components pass through it as children. Up to eight per stack. */
export function StackLayer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn(styles.layer, className)} data-stack-layer="">
      {children}
    </div>
  );
}

/**
 * Landing sections as smooth stacking sheets.
 * On desktop (>= 1024px) under normal motion and standard text scale, each layer holds via
 * off-main-thread `position: sticky` while the next rounded card glides up over it and the
 * covered sheet recedes subtly on a CSS scroll-driven `view()` timeline.
 *
 * This component only measures `--stack-top` on mount and resize (including live `.site-header`
 * height changes when the emergency banner opens or closes), rounding to integer pixels so
 * sticky headings never clip behind the header and tall sections scroll completely before pinning.
 */
export function StackedSections({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;

    const layers = Array.from(host.querySelectorAll<HTMLElement>(":scope > [data-stack-layer]"));
    if (layers.length === 0) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const shouldDisableStacking = () =>
      window.innerWidth < 1024 ||
      reducedMotionQuery.matches ||
      document.documentElement.hasAttribute("data-calm-motion") ||
      document.documentElement.hasAttribute("data-text-scale");

    const clearStackProps = () => {
      for (const layer of layers) {
        layer.style.removeProperty("--stack-top");
      }
    };

    let activeCleanup: (() => void) | null = null;

    const enableStacking = () => {
      let rafId = 0;

      const runMeasure = () => {
        rafId = 0;
        if (shouldDisableStacking()) {
          clearStackProps();
          return;
        }

        const screen = window.innerHeight;
        const headerEl = document.querySelector<HTMLElement>(".site-header");
        const measuredHeader = headerEl?.getBoundingClientRect().height ?? 0;
        const cssHeader = parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue("--site-header-h"),
        );
        const header = measuredHeader > 0 ? measuredHeader : Number.isFinite(cssHeader) ? cssHeader : 0;

        // Read all layout heights first, then write CSS custom properties in one pass.
        const layerHeights = layers.map((layer) => layer.offsetHeight);

        layers.forEach((layer, index) => {
          const fromBottom = screen - layerHeights[index];
          const top = index === 0 ? Math.min(0, fromBottom) : Math.min(header, fromBottom);
          layer.style.setProperty("--stack-top", `${Math.round(top)}px`);
        });
      };

      const scheduleMeasure = () => {
        if (rafId !== 0) return;
        rafId = window.requestAnimationFrame(runMeasure);
      };

      const resize = new ResizeObserver(scheduleMeasure);
      for (const layer of layers) resize.observe(layer);
      const headerEl = document.querySelector<HTMLElement>(".site-header");
      if (headerEl) resize.observe(headerEl);

      window.addEventListener("resize", scheduleMeasure);
      runMeasure();

      return () => {
        if (rafId !== 0) window.cancelAnimationFrame(rafId);
        resize.disconnect();
        window.removeEventListener("resize", scheduleMeasure);
        clearStackProps();
      };
    };

    const syncMode = () => {
      if (shouldDisableStacking()) {
        activeCleanup?.();
        activeCleanup = null;
        clearStackProps();
      } else if (!activeCleanup) {
        activeCleanup = enableStacking();
      }
    };

    syncMode();
    window.addEventListener("resize", syncMode);
    window.addEventListener(COMFORT_CHANGE_EVENT, syncMode);
    reducedMotionQuery.addEventListener("change", syncMode);

    return () => {
      window.removeEventListener("resize", syncMode);
      window.removeEventListener(COMFORT_CHANGE_EVENT, syncMode);
      reducedMotionQuery.removeEventListener("change", syncMode);
      activeCleanup?.();
      clearStackProps();
    };
  }, []);

  return (
    <div ref={ref} className={styles.stack}>
      {children}
    </div>
  );
}
