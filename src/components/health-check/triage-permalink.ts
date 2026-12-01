import {
  FEMALE_ONLY_SUB_REGIONS,
  SUB_REGION_INFO,
  type BodyAnatomyProfile,
  type SubRegionId,
} from "@/components/health-check/anatomy-3d-data";
import {
  AGE_BANDS,
  HEALTH_CONDITIONS,
  hasPersonalHealthProfile,
  type AgeBandId,
  type HealthConditionId,
  type PersonalHealthProfile,
} from "@/lib/health-profile";
import {
  getHealthCheckTranslations,
  isBodyPartId,
  type BodyPartId,
  type CheckAreaId,
  type DurationId,
  type SeverityId,
} from "@/lib/i18n/health-check-translations";
import { withLangPrefix } from "@/lib/i18n/routing";
import type { Lang } from "@/lib/i18n/translations";

export type TriageSide = "Left" | "Right" | "Center";
export type TriageForWhom = "self" | "child";

const VALID_PARTS = new Set<CheckAreaId>(["head", "chest", "stomach", "pelvis", "back", "arm", "leg", "mind"]);
const ALL_BODY_PARTS: readonly BodyPartId[] = ["head", "chest", "stomach", "pelvis", "back", "arm", "leg"];
const VALID_SIDES = new Set<TriageSide>(["Left", "Right", "Center"]);
const VALID_SEVERITIES = new Set<SeverityId>(["mild", "moderate", "severe"]);
const VALID_DURATIONS = new Set<DurationId>(["today", "days", "weeks", "chronic"]);
const VALID_AGE_BANDS = new Set<AgeBandId>(AGE_BANDS);
const VALID_CONDITIONS = new Set<HealthConditionId>(HEALTH_CONDITIONS);

export interface TriagePermalinkState {
  part: CheckAreaId;
  subRegion?: SubRegionId | null;
  side?: TriageSide;
  symptomId: string;
  extraSymptomIds?: string[];
  severity?: SeverityId | null;
  duration?: DurationId | null;
  forWhom?: TriageForWhom;
  bodyProfile?: BodyAnatomyProfile;
  healthProfile?: PersonalHealthProfile | null;
}

function buildTriageQueryParams(state: TriagePermalinkState, dateIso?: string): URLSearchParams {
  const params = new URLSearchParams();
  params.set("qr", "1");
  params.set("p", state.part);
  if (state.subRegion) {
    params.set("sr", state.subRegion);
    if (state.side && state.side !== "Center") {
      params.set("sd", state.side);
    }
  }
  params.set("sy", state.symptomId);
  if (state.extraSymptomIds && state.extraSymptomIds.length > 0) {
    params.set("ex", state.extraSymptomIds.join(","));
  }
  if (state.severity) params.set("sv", state.severity);
  if (state.duration) params.set("du", state.duration);
  if (state.forWhom === "child") params.set("fw", "child");
  if (state.bodyProfile === "female") params.set("bp", "female");
  if (state.healthProfile && hasPersonalHealthProfile(state.healthProfile)) {
    if (state.healthProfile.ageBand) params.set("ag", state.healthProfile.ageBand);
    if (state.healthProfile.pregnant) params.set("pr", "1");
    if (state.healthProfile.conditions.length > 0) {
      params.set("cd", state.healthProfile.conditions.join(","));
    }
  }
  if (dateIso && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    params.set("dt", dateIso);
  }
  return params;
}

/**
 * Builds a compact, deterministic URL that reproduces the exact Step 4 triage result when scanned via QR.
 */
export function buildTriageReproductionUrl(
  origin: string,
  lang: Lang,
  state: TriagePermalinkState
): string {
  const params = buildTriageQueryParams(state);
  const basePath = withLangPrefix("/health-check", lang);
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}${basePath}?${params.toString()}`;
}

/**
 * The answers as a query string without the QR marker. Kept in the tab's sessionStorage (never in
 * the address bar, so nothing lands in the history of a shared phone) to bring the result back
 * after a visit to the map. Read it with `parseTriageReproductionSearch`.
 */
export function buildTriageSessionSearch(state: TriagePermalinkState): string {
  const params = buildTriageQueryParams(state);
  params.delete("qr");
  return params.toString();
}

/**
 * Builds a compact URL to the distraction-free clinical note card opened when scanning a QR code
 * on iPhone (Safari) or Samsung / Android (Chrome), avoiding iOS Camera plain-text web-search behavior.
 */
export function buildTriageNoteUrl(
  origin: string,
  lang: Lang,
  state: TriagePermalinkState,
  dateIso?: string
): string {
  const params = buildTriageQueryParams(state, dateIso);
  const basePath = withLangPrefix("/health-check/note", lang);
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}${basePath}?${params.toString()}`;
}

export interface FallbackTriageNotePayload {
  bodyArea: string;
  anatomicalStructure?: string;
  symptoms: string[];
  painLevel?: string;
  duration?: string;
  redFlagNoticed?: boolean;
  recommendationDetail?: string;
  dateIso?: string;
}

/**
 * Builds a compact `/health-check/note` URL when `TriageSummaryCard` is rendered standalone without
 * structured symptom IDs, ensuring QR codes never fall back to raw plain text on iOS Camera.
 */
export function buildFallbackTriageNoteUrl(
  origin: string,
  lang: Lang,
  payload: FallbackTriageNotePayload
): string {
  const params = new URLSearchParams();
  params.set("qr", "1");
  if (payload.bodyArea) params.set("ba", payload.bodyArea.slice(0, 80));
  if (payload.anatomicalStructure) params.set("as", payload.anatomicalStructure.slice(0, 80));
  if (payload.symptoms.length > 0) params.set("syt", payload.symptoms.join(", ").slice(0, 140));
  if (payload.painLevel) params.set("pl", payload.painLevel.slice(0, 50));
  if (payload.duration) params.set("dut", payload.duration.slice(0, 50));
  if (payload.redFlagNoticed) params.set("rf", "1");
  if (payload.recommendationDetail) params.set("rc", payload.recommendationDetail.slice(0, 140));
  if (payload.dateIso && /^\d{4}-\d{2}-\d{2}$/.test(payload.dateIso)) {
    params.set("dt", payload.dateIso);
  }
  const basePath = withLangPrefix("/health-check/note", lang);
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}${basePath}?${params.toString()}`;
}

export function parseFallbackTriageNoteSearch(search: string): FallbackTriageNotePayload | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const bodyArea = params.get("ba")?.trim() ?? "";
  const symptomsText = params.get("syt")?.trim() ?? "";
  if (!bodyArea && !symptomsText) return null;
  const dt = params.get("dt")?.trim();
  return {
    bodyArea,
    anatomicalStructure: params.get("as")?.trim() || undefined,
    symptoms: symptomsText ? symptomsText.split(/\s*,\s*/).filter(Boolean) : [],
    painLevel: params.get("pl")?.trim() || undefined,
    duration: params.get("dut")?.trim() || undefined,
    redFlagNoticed: params.get("rf") === "1",
    recommendationDetail: params.get("rc")?.trim() || undefined,
    dateIso: dt && /^\d{4}-\d{2}-\d{2}$/.test(dt) ? dt : undefined,
  };
}

export function parseTriageNoteDate(search: string): Date | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const dt = params.get("dt")?.trim();
  if (!dt || !/^\d{4}-\d{2}-\d{2}$/.test(dt)) return null;
  const [y, m, d] = dt.split("-").map(Number);
  const parsed = new Date(y, m - 1, d);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export interface ParsedTriageReproduction {
  part: CheckAreaId;
  subRegion: SubRegionId | null;
  side: TriageSide;
  symptomId: string;
  extraSymptomIds: string[];
  severity: SeverityId | null;
  duration: DurationId | null;
  forWhom: TriageForWhom;
  bodyProfile: BodyAnatomyProfile;
  fromQr: boolean;
  healthProfile?: PersonalHealthProfile;
}

/**
 * Validates and parses QR / permalink query parameters into a safe triage state.
 */
export function parseTriageReproductionSearch(
  search: string,
  lang: Lang
): ParsedTriageReproduction | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const rawPart = params.get("p") as CheckAreaId | null;
  const rawSymptom = params.get("sy");
  if (!rawPart || !VALID_PARTS.has(rawPart) || !rawSymptom) {
    return null;
  }

  const dict = getHealthCheckTranslations(lang);
  const regionSymptoms = isBodyPartId(rawPart) ? (dict.symptoms[rawPart] ?? []) : (dict.mentalSymptoms ?? []);
  const validPrimaryIds = new Set(regionSymptoms.map((s) => s.id));
  if (!validPrimaryIds.has(rawSymptom)) {
    return null;
  }

  // Extra symptoms may come from the same area OR any other body/mind area (e.g. headache + stomachache).
  const allValidSymptomIds = new Set<string>([
    ...ALL_BODY_PARTS.flatMap((part) => (dict.symptoms[part] ?? []).map((s) => s.id)),
    ...(dict.mentalSymptoms ?? []).map((s) => s.id),
  ]);

  const rawSub = params.get("sr") as SubRegionId | null;
  const subRegion =
    isBodyPartId(rawPart) && rawSub && SUB_REGION_INFO[rawSub] && SUB_REGION_INFO[rawSub].macroPart === rawPart
      ? rawSub
      : null;

  const rawSide = params.get("sd") as TriageSide | null;
  const side: TriageSide = rawSide && VALID_SIDES.has(rawSide) ? rawSide : "Center";

  const rawEx = params.get("ex");
  const extraSymptomIds = rawEx
    ? Array.from(
        new Set(
          rawEx
            .split(",")
            .map((id) => id.trim())
            .filter((id) => id !== rawSymptom && allValidSymptomIds.has(id))
        )
      )
    : [];

  const rawSev = params.get("sv") as SeverityId | null;
  const severity: SeverityId | null = rawSev && VALID_SEVERITIES.has(rawSev) ? rawSev : null;

  const rawDur = params.get("du") as DurationId | null;
  const duration: DurationId | null = rawDur && VALID_DURATIONS.has(rawDur) ? rawDur : null;

  const forWhom: TriageForWhom = params.get("fw") === "child" ? "child" : "self";

  let bodyProfile: BodyAnatomyProfile = params.get("bp") === "female" ? "female" : "general";
  if (subRegion && FEMALE_ONLY_SUB_REGIONS.has(subRegion)) {
    bodyProfile = "female";
  }

  const rawAge = params.get("ag") as AgeBandId | null;
  const ageBand: AgeBandId | null = rawAge && VALID_AGE_BANDS.has(rawAge) ? rawAge : null;
  const pregnant = params.get("pr") === "1";
  const rawConds = params.get("cd");
  const conditions: HealthConditionId[] = rawConds
    ? Array.from(
        new Set(
          rawConds
            .split(",")
            .map((id) => id.trim())
            .filter((id): id is HealthConditionId => VALID_CONDITIONS.has(id as HealthConditionId))
        )
      )
    : [];
  const parsedProfile: PersonalHealthProfile | null =
    ageBand || pregnant || conditions.length > 0 ? { ageBand, pregnant, conditions } : null;

  if (parsedProfile?.pregnant) {
    bodyProfile = "female";
  }

  return {
    part: rawPart,
    subRegion,
    side,
    symptomId: rawSymptom,
    extraSymptomIds,
    severity,
    duration,
    forWhom,
    bodyProfile,
    fromQr: params.get("qr") === "1",
    ...(parsedProfile ? { healthProfile: parsedProfile } : {}),
  };
}
