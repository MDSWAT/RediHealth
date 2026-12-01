"use client";

import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import Link from "next/link";
import { LazyMotion, domAnimation } from "motion/react";
import type { Lang } from "@/lib/i18n/translations";
import { withLangPrefix } from "@/lib/i18n/routing";
import { cn } from "@/lib/cn";
import {
  SCREENING_RECOMMENDATIONS,
  type AgeBracketId,
  type SexFilterId,
} from "./screening-copy";
import { PreventiveScreeningScene, SCREENING_SCENE_GEOMETRY as G } from "./PreventiveScreeningScene";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon, PrinterIcon } from "@/components/ui/icons";

interface PreventiveScreeningSelectorProps {
  lang: Lang;
  className?: string;
}

export interface ScreeningSelectorUiCopy {
  needAppointmentFor: string;
  reminderOnlyNote: string;
  bookWithMediator: string;
  mediatorHelper: string;
  details: string;
  remove: string;
  step: string;
  tabsLabel: string;
  quote: [string, string];
}

/** Interface words that are not in the screening copy. */
export const SCREENING_UI: Record<Lang, ScreeningSelectorUiCopy> = {
  ru: {
    quote: ["“", "”"],
    needAppointmentFor: "Мне нужно записаться на: {title}",
    reminderOnlyNote:
      "Это только личное напоминание. Отметка обследования не записывает вас на приём к врачу.",
    bookWithMediator: "Запись через медиатора",
    mediatorHelper:
      "Медицинский медиатор может бесплатно помочь вам записаться на выбранные обследования.",
    details: "Почему это важно и что спросить у врача",
    remove: "Удалить из напоминаний",
    step: "Шаг {n} из {total}",
    tabsLabel: "Профилактические проверки",
  },
  ro: {
    quote: ["„", "”"],
    needAppointmentFor: "Trebuie să fac programare pentru: {title}",
    reminderOnlyNote:
      "Aceasta este doar o listă personală de reamintire. Bifarea unui control nu face o programare medicală.",
    bookWithMediator: "Programare cu un mediator",
    mediatorHelper:
      "Un mediator sanitar te poate ajuta gratuit să faci programarea pentru controalele bifate.",
    details: "De ce contează și ce îl întrebi pe medic",
    remove: "Scoate din listă",
    step: "Pasul {n} din {total}",
    tabsLabel: "Controale preventive",
  },
  en: {
    quote: ["“", "”"],
    needAppointmentFor: "I need to book an appointment for: {title}",
    reminderOnlyNote:
      "Personal reminder only. Ticking a check-up does not book a medical appointment.",
    bookWithMediator: "Book with a mediator",
    mediatorHelper:
      "A community health mediator can help you book these check-ups for free.",
    details: "Why it matters and what to ask your doctor",
    remove: "Remove from list",
    step: "Step {n} of {total}",
    tabsLabel: "Preventive checks",
  },
  sq: {
    quote: ["«", "»"],
    needAppointmentFor: "Duhet të caktoj takim për: {title}",
    reminderOnlyNote:
      "Vetëm listë personale kujtese. Shënimi i një kontrolli nuk cakton një takim mjekësor.",
    bookWithMediator: "Cakto me një mediator",
    mediatorHelper:
      "Një mediator shëndetësor mund të të ndihmojë falas të caktosh takimet për kontrollet e zgjedhura.",
    details: "Pse ka rëndësi dhe çfarë të pyesësh mjekun",
    remove: "Hiqe nga lista",
    step: "Hapi {n} nga {total}",
    tabsLabel: "Kontrollet parandaluese",
  },
  it: {
    quote: ["«", "»"],
    needAppointmentFor: "Devo prenotare un appuntamento per: {title}",
    reminderOnlyNote:
      "Solo promemoria personale. Spuntare un controllo non prenota un appuntamento medico.",
    bookWithMediator: "Prenota con un mediatore",
    mediatorHelper:
      "Un mediatore sanitario può aiutarti gratis a prenotare i controlli segnati.",
    details: "Perché conta e cosa chiedere al medico",
    remove: "Togli dalla lista",
    step: "Passo {n} di {total}",
    tabsLabel: "Controlli preventivi",
  },
  hr: {
    quote: ["„", "”"],
    needAppointmentFor: "Trebam dogovoriti termin za: {title}",
    reminderOnlyNote:
      "Samo osobni podsjetnik. Označavanje pregleda ne zakazuje liječnički termin.",
    bookWithMediator: "Dogovori s medijatorom",
    mediatorHelper:
      "Zdravstveni medijator može ti besplatno pomoći dogovoriti označene preglede.",
    details: "Zašto je važno i što pitati liječnika",
    remove: "Ukloni s popisa",
    step: "Korak {n} od {total}",
    tabsLabel: "Preventivni pregledi",
  },
  rom: {
    quote: ["„", "”"],
    needAppointmentFor: "Trubul te kerav programacia vash: {title}",
    reminderOnlyNote:
      "Numa personalo lil te les sama. O semnosarimos chi kerel programacia ko doktori.",
    bookWithMediator: "Programacia le mediatorea",
    mediatorHelper:
      "Jekh sastipnasko mediatoro shaj azhutil tut bi lovengo te keres programacia vash le alosarde dikhimata.",
    details: "Sostar si importanto thaj so te phushes le doktores",
    remove: "Inkal katar i lista",
    step: "Paso {n} katar {total}",
    tabsLabel: "Anglune dikhimata",
  },
};

const UI = SCREENING_UI;

/* The plan is remembered on this device. Read through an external store so the first
   client render matches the server (empty plan) and saved items appear right after. */
const STORAGE_KEY = "redihealth_screening_checklist";
const planListeners = new Set<() => void>();
let planCache: { raw: string | null; ids: string[] } = { raw: null, ids: [] };

function readPlan(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== planCache.raw) {
    let ids: string[] = [];
    try {
      const parsed = raw ? JSON.parse(raw) : [];
      ids = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
      ids = [];
    }
    planCache = { raw, ids };
  }
  return planCache.ids;
}

const EMPTY_PLAN: string[] = [];

function subscribePlan(listener: () => void) {
  planListeners.add(listener);
  return () => planListeners.delete(listener);
}

function writePlan(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage blocked: the plan simply is not remembered.
  }
  planListeners.forEach((l) => l());
}

/** Places a DOM label on the diagram at viewBox point (x, y); `ax`/`ay` pick which edge of the label sits there. */
function sceneLabelStyle(x: number, y: number, ax: "start" | "center" | "end", ay: "top" | "center" | "bottom") {
  const tx = ax === "start" ? "0" : ax === "center" ? "-50%" : "-100%";
  const ty = ay === "top" ? "0" : ay === "center" ? "-50%" : "-100%";
  return {
    left: `${(x / G.width) * 100}%`,
    top: `${(y / G.height) * 100}%`,
    transform: `translate(${tx}, ${ty})`,
  } as const;
}

const SCENE_LABEL =
  "pointer-events-none absolute whitespace-nowrap rounded-sm bg-card px-1 text-body font-semibold transition-opacity duration-[var(--dur-slow)] ease-[var(--ease-out-calm)] motion-reduce:transition-none";

const AGE_BRACKETS: AgeBracketId[] = ["18-39", "40-49", "50-69", "70+"];
const SEX_FILTERS: SexFilterId[] = ["all", "female", "male"];
type Tab = "recommendations" | "timeline" | "checklist";

export function PreventiveScreeningSelector({ lang, className = "" }: PreventiveScreeningSelectorProps) {
  const copy = SCREENING_RECOMMENDATIONS[lang] || SCREENING_RECOMMENDATIONS.ro;
  const ui = UI[lang] ?? UI.ro;
  const id = useId();

  const [ageBracket, setAgeBracket] = useState<AgeBracketId>("40-49");
  const [sexFilter, setSexFilter] = useState<SexFilterId>("all");
  const [activeTab, setActiveTab] = useState<Tab>("recommendations");
  const [timelineStep, setTimelineStep] = useState(0);
  const checkedIds = useSyncExternalStore(subscribePlan, readPlan, () => EMPTY_PLAN);

  const toggleCheck = useCallback((itemId: string) => {
    const current = readPlan();
    writePlan(current.includes(itemId) ? current.filter((x) => x !== itemId) : [...current, itemId]);
  }, []);

  const filteredInvestigations = useMemo(
    () =>
      copy.investigations.filter(
        (inv) =>
          inv.ageBrackets.includes(ageBracket) &&
          (sexFilter === "all" || inv.applicableSex === "all" || inv.applicableSex === sexFilter),
      ),
    [copy.investigations, ageBracket, sexFilter],
  );

  const checkedInvestigations = useMemo(
    () => copy.investigations.filter((inv) => checkedIds.includes(inv.id)),
    [copy.investigations, checkedIds],
  );

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "recommendations", label: copy.tabRecommendations, count: filteredInvestigations.length },
    { key: "timeline", label: copy.tabTimeline },
    { key: "checklist", label: copy.tabChecklist, count: checkedIds.length },
  ];
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const index = tabs.findIndex((t) => t.key === activeTab);
    const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length].key;
    setActiveTab(next);
    tabRefs.current[next]?.focus();
  };

  const handlePrintChecklist = () => {
    const root = document.documentElement;
    root.setAttribute("data-print-mode", "screening-checklist");
    const cleanup = () => {
      root.removeAttribute("data-print-mode");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1000);
  };

  const segment = (selected: boolean) =>
    cn(
      "min-h-[44px] rounded-lg border px-3 py-2 text-body font-semibold whitespace-nowrap transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      selected
        ? "border-foreground bg-surface-subtle text-foreground"
        : "border-border bg-card text-foreground hover:border-foreground/30 hover:bg-surface-subtle/50",
    );

  return (
    <div
      className={cn("space-y-6 rounded-xl border border-border bg-card p-6 sm:p-8", className)}
      data-testid="preventive-screening-selector"
      data-print-screening-card
    >
      <div>
        <h3 className="text-section font-bold text-foreground">
          {copy.sectionTitle}
        </h3>
        <p className="mt-1.5 max-w-(--measure-reading) text-body text-muted-foreground">
          {copy.sectionSubtitle}
        </p>
      </div>

      {/* Tabs, hidden in print */}
      <div
        role="tablist"
        aria-label={ui.tabsLabel}
        className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-6 sm:border-b sm:border-border print:hidden"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              ref={(node) => {
                tabRefs.current[tab.key] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${tab.key}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.key)}
              onKeyDown={onTabKeyDown}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-left text-body font-semibold leading-snug transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:-mb-px sm:rounded-none sm:border-0 sm:border-b-2 sm:bg-transparent sm:px-1 sm:pb-2.5 sm:pt-2",
                selected
                  ? "border-foreground bg-surface-subtle text-foreground sm:border-foreground sm:bg-transparent"
                  : "border-border-control bg-card text-muted-foreground hover:border-foreground/35 hover:text-foreground sm:border-transparent sm:bg-transparent sm:hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="text-meta font-medium tabular-nums text-muted-foreground">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${activeTab}`} className="space-y-6">
        {activeTab === "recommendations" && (
          <>
            {/* Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-x-8 print:hidden">
              <fieldset className="min-w-0">
                <legend id={`${id}-age`} className="mb-1.5 text-meta font-medium text-muted-foreground">{copy.filterAgeLabel}</legend>
                <div role="radiogroup" aria-labelledby={`${id}-age`} className="flex flex-wrap gap-2">
                  {AGE_BRACKETS.map((bracket) => (
                    <button
                      key={bracket}
                      type="button"
                      role="radio"
                      aria-checked={ageBracket === bracket}
                      onClick={() => setAgeBracket(bracket)}
                      className={segment(ageBracket === bracket)}
                    >
                      {copy.ageOptions[bracket]}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="min-w-0">
                <legend id={`${id}-sex`} className="mb-1.5 text-meta font-medium text-muted-foreground">{copy.filterSexLabel}</legend>
                <div role="radiogroup" aria-labelledby={`${id}-sex`} className="flex flex-wrap gap-2">
                  {SEX_FILTERS.map((sex) => (
                    <button
                      key={sex}
                      type="button"
                      role="radio"
                      aria-checked={sexFilter === sex}
                      onClick={() => setSexFilter(sex)}
                      className={segment(sexFilter === sex)}
                    >
                      {copy.sexOptions[sex]}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Reminder disclaimer */}
            <p
              data-testid="screening-reminder-disclaimer"
              className="rounded-lg border border-border bg-surface-subtle/60 px-4 py-3 text-meta text-muted-foreground print:hidden"
            >
              {ui.reminderOnlyNote}
            </p>

            {/* Checks */}
            {filteredInvestigations.length === 0 ? (
              <p className="border-t border-border pt-6 text-body text-muted-foreground">{copy.noResultsMessage}</p>
            ) : (
              <ul className="divide-y divide-border border-t border-border">
                {filteredInvestigations.map((inv) => {
                  const isChecked = checkedIds.includes(inv.id);
                  const checkboxId = `${id}-plan-${inv.id}`;
                  const reminderLabel = ui.needAppointmentFor.replace("{title}", inv.title);
                  return (
                    <li key={inv.id} className="py-5 break-inside-avoid">
                      <h4 className="text-body font-bold leading-snug text-foreground">{inv.title}</h4>

                      <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-meta sm:grid-cols-[max-content_minmax(0,1fr)]">
                        <dt className="font-medium text-muted-foreground">{copy.frequencyLabel}</dt>
                        <dd className="text-foreground">{inv.frequency}</dd>
                        <dt className="font-medium text-muted-foreground">{copy.cnasLabel}</dt>
                        <dd className="text-foreground">{inv.cnasBadge}</dd>
                        <dt className="font-medium text-muted-foreground">{copy.preparationLabel}</dt>
                        <dd className="text-foreground">{inv.preparation}</dd>
                      </dl>

                      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between print:hidden">
                        <label
                          htmlFor={checkboxId}
                          className={cn(
                            "inline-flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-body font-medium leading-snug transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                            isChecked
                              ? "border-sapphire bg-sapphire-soft/55 text-foreground"
                              : "border-border bg-card text-foreground hover:border-sapphire/50 hover:bg-surface-subtle/50",
                          )}
                        >
                          <input
                            id={checkboxId}
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCheck(inv.id)}
                            className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-sapphire)]"
                          />
                          <span>{reminderLabel}</span>
                        </label>

                        <Link
                          href={withLangPrefix("/mediatori#solicita", lang)}
                          className="inline-flex min-h-[44px] shrink-0 items-center self-start whitespace-nowrap rounded-lg px-2 text-body font-semibold text-sapphire underline decoration-sapphire/35 underline-offset-4 transition-colors duration-[var(--dur-fast)] hover:decoration-sapphire focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-center"
                        >
                          {ui.bookWithMediator}
                        </Link>
                      </div>

                      <details className="group mt-2.5">
                        <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-body font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground [&::-webkit-details-marker]:hidden print:hidden">
                          {ui.details}
                          <ChevronDownIcon className="h-4 w-4 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-calm)] group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                        </summary>
                        <div className="mt-2 space-y-2 border-l border-border pl-4 text-body">
                          <p>
                            <span className="font-medium text-foreground">{copy.earlyBenefitLabel}. </span>
                            <span className="text-muted-foreground">{inv.earlyBenefit}</span>
                          </p>
                          <p>
                            <span className="font-medium text-foreground">{copy.doctorQuestionLabel}: </span>
                            <span className="text-muted-foreground">
                              {ui.quote[0]}
                              {inv.doctorQuestion}
                              {ui.quote[1]}
                            </span>
                          </p>
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {activeTab === "timeline" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* The chart stays in view while the reader goes down the four steps */}
            <div className="lg:sticky lg:top-28 lg:col-span-7">
              <div className="relative aspect-video w-full">
                <LazyMotion features={domAnimation} strict>
                  <PreventiveScreeningScene step={timelineStep} playing={false} />
                </LazyMotion>
                {/* Labels live in the DOM, anchored to the drawing's coordinates. The step list carries the same meaning for screen readers. */}
                <div aria-hidden="true">
                  <span
                    className={cn(SCENE_LABEL, "text-muted-foreground")}
                    style={sceneLabelStyle(244, G.symptomY - 3, "end", "bottom")}
                  >
                    {copy.sceneLabels.symptoms}
                  </span>
                  <span
                    className={cn(SCENE_LABEL, "text-muted-foreground")}
                    style={sceneLabelStyle(G.plotRight, G.baselineY + 5, "end", "top")}
                  >
                    {copy.sceneLabels.time} →
                  </span>
                  <span
                    className={cn(SCENE_LABEL, "text-muted-foreground")}
                    style={sceneLabelStyle(G.plotRight, 22, "end", "bottom")}
                  >
                    {copy.sceneLabels.untreated}
                  </span>
                  <span
                    className={cn(SCENE_LABEL, "text-sapphire", timelineStep >= 1 ? "opacity-100" : "opacity-0")}
                    style={sceneLabelStyle(G.checkX - 13, 29, "end", "center")}
                  >
                    {copy.sceneLabels.check}
                  </span>
                  <span
                    className={cn(SCENE_LABEL, "text-sapphire", timelineStep >= 2 ? "opacity-100" : "opacity-0")}
                    style={sceneLabelStyle(G.checkX, G.baselineY + 5, "center", "top")}
                  >
                    {copy.sceneLabels.foundEarly}
                  </span>
                  <span
                    className={cn(SCENE_LABEL, "text-sapphire", timelineStep >= 3 ? "opacity-100" : "opacity-0")}
                    style={sceneLabelStyle(G.plotRight, G.baselineY - 8, "end", "bottom")}
                  >
                    {copy.sceneLabels.treated}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-meta text-muted-foreground" aria-live="polite">
                {ui.step.replace("{n}", String(timelineStep + 1)).replace("{total}", String(copy.timelineSteps.length))}:{" "}
                <span className="font-medium text-foreground">{copy.timelineSteps[timelineStep]?.title}</span>
              </p>
            </div>
            <ol className="divide-y divide-border border-y border-border lg:col-span-5">
              {copy.timelineSteps.map((stepItem, idx) => {
                const isActive = timelineStep === idx;
                return (
                  <li key={stepItem.stepNumber}>
                    <button
                      type="button"
                      aria-current={isActive ? "step" : undefined}
                      onClick={() => setTimelineStep(idx)}
                      className={cn(
                        "flex w-full items-start gap-3 py-4 text-left transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-meta font-bold tabular-nums",
                          isActive ? "bg-foreground text-white" : "bg-surface-subtle text-muted-foreground",
                        )}
                      >
                        {idx + 1}
                      </span>
                      <span>
                        <span className="block text-meta font-semibold text-foreground">{stepItem.title}</span>
                        <span className="mt-0.5 block text-body text-muted-foreground">{stepItem.description}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {activeTab === "checklist" && (
          <div className="border-t border-border pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <h4 className="text-body font-bold text-foreground">{copy.checklistTitle}</h4>
                <p className="text-body text-muted-foreground">
                  {checkedIds.length > 0
                    ? copy.checklistCounter
                        .replace("{completed}", String(checkedInvestigations.length))
                        .replace("{total}", String(copy.investigations.length))
                    : copy.checklistSubtitle}
                </p>
                <p className="text-meta text-muted-foreground print:hidden">
                  {ui.reminderOnlyNote} {ui.mediatorHelper}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0 self-start print:hidden">
                <Button
                  href={withLangPrefix("/mediatori#solicita", lang)}
                  variant="action"
                  size="md"
                >
                  <span>{ui.bookWithMediator}</span>
                </Button>
                {checkedInvestigations.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={handlePrintChecklist}
                  >
                    <PrinterIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.printChecklistButton}</span>
                  </Button>
                )}
              </div>
            </div>

            {checkedInvestigations.length === 0 ? (
              <div className="mt-6 border-t border-border pt-6">
                <p className="text-body text-muted-foreground">{copy.checklistEmpty}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab("recommendations")}
                  className="mt-3 inline-flex min-h-[44px] items-center whitespace-nowrap text-body font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground print:hidden"
                >
                  {copy.tabRecommendations}
                </button>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {checkedInvestigations.map((inv) => (
                  <li key={inv.id} className="py-4 break-inside-avoid">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1.5">
                        <p className="text-body font-bold text-foreground">{inv.title}</p>
                        <p className="text-body text-muted-foreground">
                          {inv.frequency} — {inv.cnasBadge}
                        </p>
                        <p className="text-meta text-muted-foreground">
                          <span className="font-medium text-foreground">{copy.preparationLabel}: </span>
                          {inv.preparation}
                        </p>
                        <p className="text-meta text-muted-foreground">
                          <span className="font-medium text-foreground">{copy.doctorQuestionLabel}: </span>
                          {ui.quote[0]}
                          {inv.doctorQuestion}
                          {ui.quote[1]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCheck(inv.id)}
                        className="inline-flex min-h-[44px] shrink-0 items-center self-start whitespace-nowrap text-body font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground sm:self-center print:hidden"
                      >
                        {ui.remove}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
