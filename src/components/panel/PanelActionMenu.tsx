"use client";

import { useEffect, useRef, type ReactNode } from "react";

type PanelActionMenuProps = {
  label: string;
  children: ReactNode;
  className?: string;
  summaryClassName?: string;
  summaryAriaLabel?: string;
  summaryTitle?: string;
  menuClassName?: string;
  triggerContent?: ReactNode;
};

/**
 * Accessible disclosure action menu for panel rows and headers.
 * Closes on outside pointer press, Escape (restoring focus to the trigger),
 * and whenever a child button or link is activated.
 */
export function PanelActionMenu({
  label,
  children,
  className,
  summaryClassName = "crm-button whitespace-nowrap",
  summaryAriaLabel,
  summaryTitle,
  menuClassName,
  triggerContent,
}: PanelActionMenuProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (detailsRef.current?.open && event.target instanceof Node && !detailsRef.current.contains(event.target)) {
        detailsRef.current.open = false;
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && detailsRef.current?.open) {
        event.preventDefault();
        event.stopPropagation();
        detailsRef.current.open = false;
        detailsRef.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return (
    <details ref={detailsRef} className={className ? `crm-menu ${className}` : "crm-menu"}>
      <summary
        className={summaryClassName}
        aria-label={summaryAriaLabel}
        title={summaryTitle}
      >
        {triggerContent ?? label}
      </summary>
      <div
        className={menuClassName}
        onClick={(event) => {
          if (event.target instanceof HTMLElement && event.target.closest("button, a") && detailsRef.current) {
            detailsRef.current.open = false;
          }
        }}
      >
        {children}
      </div>
    </details>
  );
}
