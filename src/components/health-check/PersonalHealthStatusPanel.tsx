"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDownIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  AGE_BANDS,
  HEALTH_CONDITIONS,
  HEALTH_PROFILE_COPY,
  hasPersonalHealthProfile,
  type AgeBandId,
  type HealthConditionId,
  type PersonalHealthProfile,
} from "@/lib/health-profile";
import { withLangPrefix } from "@/lib/i18n/routing";
import type { Lang } from "@/lib/i18n/translations";

interface PersonalHealthStatusPanelProps {
  lang: Lang;
  profile: PersonalHealthProfile;
  onChange: (next: PersonalHealthProfile) => void;
  onClear: () => void;
  variant?: "compact" | "account";
  /** When false (e.g. male body explicitly chosen in Symptom Check), pregnancy checkbox can still be shown if already checked. */
  showPregnancy?: boolean;
  className?: string;
}

export function PersonalHealthStatusPanel({
  lang,
  profile,
  onChange,
  onClear,
  variant = "compact",
  showPregnancy = true,
  className = "",
}: PersonalHealthStatusPanelProps) {
  const copy = HEALTH_PROFILE_COPY[lang] ?? HEALTH_PROFILE_COPY.ro;
  const id = useId();
  const [expanded, setExpanded] = useState(variant === "account");
  const hasValues = hasPersonalHealthProfile(profile);

  const summaryItems: string[] = [];
  if (profile.ageBand) summaryItems.push(copy.ageOptions[profile.ageBand]);
  if (profile.pregnant) summaryItems.push(copy.pregnantBadge);
  for (const cond of profile.conditions) {
    summaryItems.push(copy.conditions[cond]);
  }

  function handleAgeToggle(band: AgeBandId) {
    onChange({
      ...profile,
      ageBand: profile.ageBand === band ? null : band,
    });
  }

  function handlePregnancyToggle() {
    onChange({
      ...profile,
      pregnant: !profile.pregnant,
    });
  }

  function handleConditionToggle(condition: HealthConditionId) {
    const exists = profile.conditions.includes(condition);
    onChange({
      ...profile,
      conditions: exists
        ? profile.conditions.filter((item) => item !== condition)
        : [...profile.conditions, condition],
    });
  }

  const controlsBody = (
    <div className="space-y-4">
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-meta font-medium text-muted-foreground">
          {copy.ageLabel}
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {AGE_BANDS.map((band) => {
            const active = profile.ageBand === band;
            return (
              <button
                key={band}
                type="button"
                aria-pressed={active}
                onClick={() => handleAgeToggle(band)}
                className={cn(
                  "press-row inline-flex min-h-11 items-center justify-center rounded-lg border px-2.5 py-2 text-center text-meta font-semibold whitespace-nowrap transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  active
                    ? "border-sapphire bg-sapphire text-white"
                    : "border-border-control/75 bg-card text-foreground hover:border-sapphire/50 hover:bg-sapphire-soft/30"
                )}
              >
                {copy.ageOptions[band]}
              </button>
            );
          })}
        </div>
      </fieldset>

      {(showPregnancy || profile.pregnant) && (
        <div>
          <span className="mb-1.5 block text-meta font-medium text-muted-foreground">
            {copy.pregnancyLabel}
          </span>
          <label
            htmlFor={`${id}-pregnant`}
            className={cn(
              "inline-flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-body font-medium transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring sm:w-auto",
              profile.pregnant
                ? "border-sapphire bg-sapphire-soft/60 text-foreground"
                : "border-border-control/75 bg-card text-foreground hover:border-sapphire/50 hover:bg-sapphire-soft/25"
            )}
          >
            <input
              id={`${id}-pregnant`}
              type="checkbox"
              checked={profile.pregnant}
              onChange={handlePregnancyToggle}
              className="h-4.5 w-4.5 shrink-0 accent-[var(--color-sapphire)]"
            />
            <span>{copy.pregnancyCheckbox}</span>
          </label>
        </div>
      )}

      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-meta font-medium text-muted-foreground">
          {copy.conditionsLabel}
        </legend>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {HEALTH_CONDITIONS.map((condition) => {
            const active = profile.conditions.includes(condition);
            const checkboxId = `${id}-cond-${condition}`;
            return (
              <label
                key={condition}
                htmlFor={checkboxId}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-meta font-medium transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  active
                    ? "border-sapphire bg-sapphire-soft/60 text-foreground"
                    : "border-border-control/75 bg-card text-foreground hover:border-sapphire/50 hover:bg-sapphire-soft/25"
                )}
              >
                <input
                  id={checkboxId}
                  type="checkbox"
                  checked={active}
                  onChange={() => handleConditionToggle(condition)}
                  className="h-4 w-4 shrink-0 accent-[var(--color-sapphire)]"
                />
                <span className="min-w-0 leading-snug">{copy.conditions[condition]}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-meta text-muted-foreground">
          {hasValues ? copy.savedNotice : copy.privacyNote}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {hasValues && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-11 items-center rounded-lg px-2 text-meta font-semibold whitespace-nowrap text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copy.clearButton}
            </button>
          )}
          {variant === "account" && (
            <Link
              href={withLangPrefix("/health-check", lang)}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-sapphire bg-sapphire px-4 py-2 text-body font-semibold whitespace-nowrap text-white transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:bg-sapphire/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              {copy.useInSymptomCheck}
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  if (variant === "account") {
    return (
      <section
        aria-labelledby={`${id}-account-title`}
        data-testid="account-health-profile"
        className={cn(
          "rounded-2xl border border-border bg-card p-6 sm:p-8",
          className
        )}
      >
        <div className="mb-5">
          <h2 id={`${id}-account-title`} className="text-title font-semibold text-foreground">
            {copy.accountTitle}
          </h2>
          <p className="mt-1.5 max-w-2xl text-body text-muted-foreground">
            {copy.accountLead}
          </p>
        </div>
        {controlsBody}
      </section>
    );
  }

  return (
    <div
      data-testid="symptom-check-health-profile"
      className={cn(
        "mt-2.5 border-t border-border/75 pt-2.5",
        className
      )}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={`${id}-panel`}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-meta font-semibold text-foreground">
            {copy.compactTitle}
          </span>
          {summaryItems.length > 0 ? (
            <span className="mt-0.5 block truncate text-meta font-medium text-sapphire">
              {summaryItems.join(", ")}
            </span>
          ) : (
            <span className="mt-0.5 block text-meta text-muted-foreground">
              {copy.compactHint}
            </span>
          )}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] motion-reduce:transition-none",
            expanded && "rotate-180"
          )}
        />
      </button>

      {expanded && (
        <div id={`${id}-panel`} className="mt-2.5 rounded-lg border border-border/75 bg-card p-3">
          {controlsBody}
        </div>
      )}
    </div>
  );
}
