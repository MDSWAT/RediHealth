"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { PhoneIcon, CloseIcon } from "@/components/ui/icons";
import { DesktopEmergencyCard } from "@/components/emergency/DesktopEmergencyCard";
import styles from "@/components/emergency/EmergencyOverlay.module.css";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n/language-context";
import { translations } from "@/lib/i18n/translations";

export type EmergencyDialerGateProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function useSafeLanguage() {
  try {
    const ctx = useLanguage();
    const lang = ctx?.lang || "ro";
    const baseT = translations[lang] ?? translations.ro;
    const t = {
      ...baseT,
      ...(ctx?.t || {}),
      emergency: ctx?.t?.emergency ?? baseT.emergency,
    };
    return { lang, t };
  } catch {
    return { lang: "ro" as const, t: translations.ro };
  }
}

function isPointerOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

/**
 * The site never dials by itself. On a phone this opens the keypad with 112 filled in, after
 * saying that the reader still presses call; on a computer it shows the number to dial.
 * Uses a native top-layer <dialog> portaled to document.body so sticky/blurred headers can never
 * clip or shift the confirmation sheet off-screen.
 */
export function EmergencyDialerGate({
  open,
  onOpenChange,
}: EmergencyDialerGateProps) {
  const { t } = useSafeLanguage();
  const e = t.emergency;

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    const userAgent = navigator.userAgent || "";
    return (
      /Mobi|Android|iPhone|iPad|iPod/i.test(userAgent) ||
      window.matchMedia("(max-width: 768px)").matches
    );
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");
    const handler = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches || /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ""));
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    if (!dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    const handleClose = () => {
      // Ignore stale queued `close` events from Strict Mode / effect cleanup when the dialog is already open again.
      if (dialog.open) return;
      onOpenChangeRef.current(false);
    };

    // Light-dismiss fallback for browsers without native <dialog closedby="any"> (e.g. Safari).
    const supportsClosedBy = typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;
    let pressedOutside = false;
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isPointerOutsideDialog(event, dialog);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isPointerOutsideDialog(event, dialog)) {
        if (typeof dialog.close === "function") dialog.close();
        else onOpenChangeRef.current(false);
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    if (!supportsClosedBy) {
      dialog.addEventListener("pointerdown", handlePointerDown);
      dialog.addEventListener("pointerup", handlePointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener("pointerdown", handlePointerDown);
        dialog.removeEventListener("pointerup", handlePointerUp);
      }
      if (dialog.open && typeof dialog.close === "function") {
        dialog.close();
      }
    };
  }, [open]);

  if (!open) return null;

  const dialogNode = (
    <dialog
      ref={dialogRef}
      aria-labelledby="dialer-gate-title"
      className={styles.dialog}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {isMobile ? (
        <div
          className={cn(
            styles.panel,
            "relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-xl border border-border bg-card p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-foreground shadow-xl sm:max-h-[85dvh] sm:rounded-xl sm:p-6"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <h2 id="dialer-gate-title" className="pt-1 text-title font-semibold text-foreground">
              {e.dialerGateTitle}
            </h2>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={e.closeWindowAria}
              className="press-row -mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-[var(--dur-fast)] hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              <CloseIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <p className="text-body text-foreground">{e.dialerNotice}</p>
            <p className="text-body text-muted-foreground">{e.dialerFreeNote}</p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Button
              href="tel:112"
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => onOpenChange(false)}
              className="min-h-14 px-6"
            >
              <PhoneIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{e.openDialerButton}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              fullWidth
              autoFocus
              onClick={() => onOpenChange(false)}
            >
              {e.cancelButton}
            </Button>
          </div>
        </div>
      ) : (
        <div className={cn(styles.card, "relative w-full")}>
          <DesktopEmergencyCard titleId="dialer-gate-title" onDismiss={() => onOpenChange(false)} />
        </div>
      )}
    </dialog>
  );

  if (typeof document === "undefined") return dialogNode;
  return createPortal(dialogNode, document.body);
}
