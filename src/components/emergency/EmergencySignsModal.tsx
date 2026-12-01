"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { ListenButton } from "@/components/ui/ListenButton";
import { CloseIcon, PhoneIcon } from "@/components/ui/icons";
import { useReadAloud } from "@/components/health-check/readingTools";
import { useModalAutoScroll } from "@/components/news/use-sheet-dialog";
import { DispatcherScriptAccordion } from "@/components/emergency/DispatcherScriptAccordion";
import { EmergencyDialerGate } from "@/components/emergency/EmergencyDialerGate";
import styles from "@/components/emergency/EmergencyOverlay.module.css";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n/language-context";
import { translations, type Lang } from "@/lib/i18n/translations";

export type EmergencySignsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const signsAudioCopy: Record<Lang, { listen: string; stop: string }> = {
  ro: { listen: "Ascultă semnele", stop: "Oprește" },
  en: { listen: "Listen to signs", stop: "Stop" },
  sq: { listen: "Dëgjo shenjat", stop: "Ndalo" },
  it: { listen: "Ascolta i segnali", stop: "Ferma" },
  hr: { listen: "Poslušaj znakove", stop: "Zaustavi" },
  rom: { listen: "Ashun e semnurya", stop: "Achav" },
  ru: { listen: "Прослушать признаки", stop: "Остановить" },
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
 * EmergencySignsModal: when to call 112, as a calm, scannable list.
 * Uses a native top-layer <dialog> portaled to document.body so header/footer ancestors can never
 * trap positioning. The list scrolls inside the dialog so the call button stays in view on short screens.
 */
export function EmergencySignsModal({
  open,
  onOpenChange,
}: EmergencySignsModalProps) {
  const { t, lang } = useSafeLanguage();
  const voice = useReadAloud(lang);
  const { stop: stopVoice } = voice;
  const audio = signsAudioCopy[lang];
  const e = t.emergency;
  const signs = e.signs;

  const [dialerGateOpen, setDialerGateOpen] = useState(false);

  useEffect(() => {
    if (!open) stopVoice();
  }, [open, stopVoice]);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  useModalAutoScroll(open, panelRef);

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
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="emergency-signs-title"
        aria-describedby="emergency-signs-description"
        className={cn(styles.dialog, styles.dialogWide)}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div
          ref={panelRef}
          className={cn(
            styles.panel,
            "relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-xl border border-border bg-card text-foreground shadow-2xl sm:max-h-[85dvh] sm:rounded-xl"
          )}
        >
          <div className="shrink-0 border-b border-border px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2
                  id="emergency-signs-title"
                  className="text-title font-semibold"
                >
                  {e.signsModalTitle}
                </h2>
                <p id="emergency-signs-description" className="mt-1 text-meta text-muted-foreground">
                  {e.signsModalSubtitle}
                </p>
              </div>

              <div className="-mr-2 -mt-1 flex shrink-0 items-center gap-2">
                {voice.available ? (
                  <div className="hidden sm:block">
                    <ListenButton
                      uiLang={lang}
                      isPlaying={voice.speaking}
                      label={audio.listen}
                      stopLabel={audio.stop}
                      onToggle={() =>
                        voice.speaking
                          ? voice.stop()
                          : voice.speak([
                              e.signsModalTitle,
                              e.signsModalSubtitle,
                              ...signs.map((s) => `${s.title}. ${s.description}`),
                            ])
                      }
                    />
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label={e.closeSignsModalAria}
                  className="press-row flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-[var(--dur-fast)] hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                >
                  <CloseIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {voice.available ? (
              <div className="mt-3 sm:hidden">
                <ListenButton
                  uiLang={lang}
                  isPlaying={voice.speaking}
                  label={audio.listen}
                  stopLabel={audio.stop}
                  onToggle={() =>
                    voice.speaking
                      ? voice.stop()
                      : voice.speak([
                          e.signsModalTitle,
                          e.signsModalSubtitle,
                          ...signs.map((s) => `${s.title}. ${s.description}`),
                        ])
                  }
                />
              </div>
            ) : null}
          </div>

          <div
            data-modal-scroller="true"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-7"
          >
            <ul className="divide-y divide-border">
              {signs.map((sign, index) => (
                <li
                  key={sign.id}
                  style={{ "--i": index + 2 } as React.CSSProperties}
                  className="list-in flex items-start gap-3 py-4"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-meta font-semibold tabular-nums text-primary"
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-body font-semibold leading-snug">{sign.title}</h3>
                    <p className="mt-1 text-meta text-muted-foreground">
                      {sign.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-1">
              <DispatcherScriptAccordion defaultOpen={false} />
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-7 sm:pb-4">
            <span className="text-center text-meta text-muted-foreground sm:text-left">
              {e.freeServiceNotice}
            </span>

            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => setDialerGateOpen(true)}
              className="min-h-14 shrink-0 px-6"
            >
              <PhoneIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{e.call112}</span>
            </Button>
          </div>
        </div>
      </dialog>

      <EmergencyDialerGate
        open={dialerGateOpen}
        onOpenChange={setDialerGateOpen}
      />
    </>
  );

  if (typeof document === "undefined") return dialogNode;
  return createPortal(dialogNode, document.body);
}
