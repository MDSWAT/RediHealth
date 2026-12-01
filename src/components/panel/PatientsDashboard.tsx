"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { crmTranslations } from "@/lib/i18n/crm-translations";
import { panelDesignTranslations } from "@/lib/i18n/panel-design-translations";
import type { PatientItem } from "@/lib/types/patient";
import { AdminShell } from "./AdminShell";
import { PatientsTable } from "./PatientsTable";
import { useLanguage } from "@/lib/i18n/language-context";
import { langToLocale, panelTranslations } from "@/lib/i18n/panel-translations";
import { normalizePatientsFromApi } from "@/lib/api-normalizers";
import { getFollowupState } from "@/lib/patient-helpers";
import { usePanelRuntime } from "./PanelRuntime";

interface PatientsDashboardProps {
  initialPatients: PatientItem[];
  userEmail: string;
  userRole?: string;
  isAdmin?: boolean;
  isRomania: boolean;
  databaseAvailable: boolean;
  pendingRequestsCount?: number;
}

type CohortKey = "all" | "active" | "due" | "archived";

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function isDueFollowup(patient: PatientItem): boolean {
  const { state } = getFollowupState(patient.followups);
  return state === "overdue" || state === "today";
}

export function PatientsDashboard({
  initialPatients,
  userEmail,
  userRole,
  isAdmin,
  isRomania,
  databaseAvailable,
  pendingRequestsCount = 0,
}: PatientsDashboardProps) {
  const { lang } = useLanguage();
  const { request: fetch } = usePanelRuntime();
  const t = panelTranslations[lang].patientsDashboard;
  const crm = crmTranslations[lang];
  const copy = panelDesignTranslations[lang];
  const [patients, setPatients] = useState<PatientItem[]>(initialPatients);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [cohort, setCohort] = useState<CohortKey>("all");
  const [syncedAt, setSyncedAt] = useState<Date>(() => new Date());
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const formatSyncClock = useCallback(
    (date: Date) =>
      new Intl.DateTimeFormat(langToLocale[lang], {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date),
    [lang],
  );

  const syncedTimeLabel = isHydrated ? formatSyncClock(syncedAt) : "";

  const handleRefresh = useCallback(async () => {
    if (!databaseAvailable) return;
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const response = await fetch("/api/patients");
      const data = (await response.json().catch(() => ({}))) as { patients?: unknown; error?: string };
      if (!response.ok) {
        setRefreshError(data.error || crm.loadError);
        return;
      }
      setPatients(normalizePatientsFromApi(data.patients));
      setSyncedAt(new Date());
    } catch (err) {
      console.error("Failed to refresh patients", err);
      setRefreshError(crm.loadError);
    } finally {
      setIsRefreshing(false);
    }
  }, [crm.loadError, databaseAvailable, fetch]);

  useEffect(() => {
    if (!databaseAvailable) return;
    function onKeyDown(event: KeyboardEvent) {
      if (isEditableElement(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.shiftKey && event.key.toLowerCase() === "r") {
        event.preventDefault();
        void handleRefresh();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [databaseAvailable, handleRefresh]);

  const counts = useMemo(() => {
    let active = 0;
    let due = 0;
    let archived = 0;
    for (const patient of patients) {
      if (patient.status === "active") active += 1;
      if (patient.status === "archived") archived += 1;
      if (isDueFollowup(patient)) due += 1;
    }
    return {
      all: patients.length,
      active,
      due,
      archived,
    };
  }, [patients]);

  const cohortPatients = useMemo(() => {
    switch (cohort) {
      case "active":
        return patients.filter((p) => p.status === "active");
      case "due":
        return patients.filter(isDueFollowup);
      case "archived":
        return patients.filter((p) => p.status === "archived");
      default:
        return patients;
    }
  }, [patients, cohort]);

  const cohortItems: Array<{
    key: CohortKey;
    label: string;
    hint: string;
    count: number;
  }> = [
    { key: "all", label: copy.cohortAll, hint: copy.cohortAllHint, count: counts.all },
    { key: "active", label: copy.cohortActive, hint: copy.cohortActiveHint, count: counts.active },
    { key: "due", label: copy.cohortDue, hint: copy.cohortDueHint, count: counts.due },
    { key: "archived", label: copy.cohortArchived, hint: copy.cohortArchivedHint, count: counts.archived },
  ];

  return (
    <AdminShell
      userEmail={userEmail}
      userRole={userRole}
      isAdmin={isAdmin}
      pendingCount={pendingRequestsCount}
      mobilePatientCreation={databaseAvailable ? { isRomania } : undefined}
    >
      <main id="main-content" className="crm-page patient-directory-page">
        <section className="mx-auto w-full max-w-7xl">
          {isRefreshing ? (
            <div
              role="progressbar"
              aria-label={copy.refreshingList}
              className="mb-4 h-1 w-full overflow-hidden rounded-xs bg-[var(--panel-line)]"
            >
              <div className="panel-indeterminate-bar h-full bg-sapphire" />
            </div>
          ) : null}

          <header className="patient-directory-header mb-5!">
            <div className="min-w-0 space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--panel-ink)] sm:text-[1.875rem]">
                {copy.patientTitle}
              </h1>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <p className="text-[15px] leading-relaxed text-[var(--panel-muted)]">
                  {copy.patientSubtitle}
                </p>
                {syncedTimeLabel ? (
                  <p className="patient-directory-sync font-display tabular-nums sm:border-l sm:border-[var(--panel-line)] sm:pl-3">
                    {copy.syncedLabel} {syncedTimeLabel}
                  </p>
                ) : null}
              </div>
            </div>
          </header>

          {refreshError ? (
            <div
              role="alert"
              className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-[#b91c1c] dark:text-[#ffb4b4]"
            >
              <span>{refreshError}</span>
              <button
                type="button"
                onClick={() => setRefreshError(null)}
                className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold underline underline-offset-2 hover:no-underline"
              >
                {crm.close}
              </button>
            </div>
          ) : null}

          {!databaseAvailable ? (
            <p className="rounded-2xl border border-[var(--panel-line)] bg-[var(--panel-surface)] p-6 text-sm leading-relaxed text-[var(--panel-ink)]">
              {t.noDatabase}
            </p>
          ) : (
            <>
              <div
                role="group"
                aria-label={copy.cohortAria}
                className="patient-cohorts"
              >
                {cohortItems.map((item) => {
                  const active = cohort === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCohort(item.key)}
                      title={item.hint}
                      className={`patient-cohort whitespace-nowrap transition-colors ${
                        active
                          ? "text-[var(--color-sapphire)] dark:text-[#bad7fa]"
                          : "hover:text-[var(--panel-ink)]"
                      }`}
                    >
                      <span className="text-sm font-medium">{item.label}</span>
                      <span className="text-[0.8125rem] font-normal font-display tabular-nums">
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <PatientsTable
                isAdmin={isAdmin}
                isRomania={isRomania}
                initialPatients={cohortPatients}
                onPatientsChange={setPatients}
                onRefresh={handleRefresh}
                isRefreshing={isRefreshing}
              />
            </>
          )}
        </section>
      </main>
    </AdminShell>
  );
}
