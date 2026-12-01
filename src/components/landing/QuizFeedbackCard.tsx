"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { HealthMyth } from "@/lib/i18n/health-myths";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n/language-context";

export interface QuizFeedbackCardProps {
  myth: HealthMyth;
  userAnswer: boolean;
  onNext: () => void;
  isLastMyth: boolean;
  /** Move focus to the verdict when it appears right after answering (the answer buttons give way to static chips). */
  focusOnMount?: boolean;
}

/** Place in the reading order of the verdict: each part follows the one above it by one beat. */
const step = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * Crisp editorial reveal under the two answer choices: a plain-text verdict, a concise
 * explanation, a clean typographic source line, and a single non-wrapping next button.
 */
export function QuizFeedbackCard({
  myth,
  userAnswer,
  onNext,
  isLastMyth,
  focusOnMount = false,
}: QuizFeedbackCardProps) {
  const { t } = useLanguage();
  const q = t.quiz;
  const verdictRef = useRef<HTMLParagraphElement>(null);
  const isMatch = userAnswer === myth.isTrue;

  useEffect(() => {
    if (focusOnMount) verdictRef.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  return (
    <div className="fhs-enter mt-5 border-t border-border/90 pt-5 dark:border-white/15">
      <p
        ref={verdictRef}
        tabIndex={-1}
        className={cn(
          "text-title font-semibold leading-snug outline-none",
          isMatch ? "text-sapphire dark:text-sapphire-border" : "text-foreground dark:text-paper",
        )}
      >
        {isMatch ? q.correctAnswerTag : myth.statusTag}
      </p>

      <p style={step(1)} className="list-in mt-2.5 max-w-(--measure-reading) text-pretty text-body leading-relaxed text-foreground/90 dark:text-paper/90">
        {myth.explanation}
      </p>

      <p style={step(2)} className="list-in mt-2 text-meta text-muted-foreground dark:text-mist">
        <span>{q.sourcePrefix}</span> {myth.source}
      </p>

      <div style={step(3)} className="list-in mt-5 flex flex-wrap items-center justify-end gap-3 pt-1">
        <Button
          type="button"
          variant="action"
          onClick={onNext}
          className="group shrink-0 whitespace-nowrap dark:bg-paper dark:text-ink-950 dark:hover:bg-paper/90 dark:focus-visible:ring-paper dark:focus-visible:ring-offset-ink-800"
        >
          <span>{isLastMyth ? q.restartFirstMyth : q.nextMyth}</span>
        </Button>
      </div>
    </div>
  );
}
