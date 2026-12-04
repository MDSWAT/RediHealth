import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./StackedSections.module.css";

/** One section band of the landing page. Server Components pass through it as children. */
export function StackLayer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn(styles.layer, className)} data-stack-layer="">
      {children}
    </div>
  );
}

/**
 * Landing section flow wrapper. Renders every section in natural, non-overlapping document
 * order across mobile, tablet, and desktop so sticky cover-up sheets never clip headings,
 * dim interactive sections, or trigger scroll-timeline GPU flickering.
 */
export function StackedSections({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}
