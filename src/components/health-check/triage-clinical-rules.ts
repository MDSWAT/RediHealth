import type { PersonalHealthProfile } from "@/lib/health-profile";
import type {
  BodyPartId,
  CheckAreaId,
  DurationId,
  SeverityId,
  SymptomChoice,
  UrgencyLevel,
  getHealthCheckTranslations,
} from "@/lib/i18n/health-check-translations";

// Acute surgical (appendicitis, peritonitis, ectopic pregnancy) and ischemic emergency presentations (DEF-18)
export const ACUTE_RED_FLAG_SYMPTOM_IDS = new Set<string>([
  "stomach_lower_sharp", // Acute appendicitis / peritoneal signs in right lower quadrant
  "stomach_severe_widespread", // Acute abdomen / peritonitis
  "pelvis_pregnancy_bleeding", // Ectopic pregnancy / acute gynecologic hemorrhage or infection
  "chest_warning", // Acute coronary syndrome / myocardial infarction
  "head_sudden_severe", // Thunderclap headache / intracranial emergency
  "head_neck_red_flag", // Meningeal stiffness with fever or confusion
  "back_severe_difficulty", // Cauda equina syndrome / severe neurovascular deficit
  "arm_sudden_swelling", // Sudden arm weakness: stroke until proven otherwise
  "leg_sudden_swelling", // Deep vein thrombosis / pulmonary embolism risk
  "mind_crisis_self_harm", // Acute self-harm or suicidal crisis: immediate 112 emergency
]);

export function isAcuteSurgicalOrEmergency(symptom: Pick<SymptomChoice, "id" | "isRedFlag"> | null): boolean {
  if (!symptom) return false;
  return Boolean(symptom.isRedFlag || ACUTE_RED_FLAG_SYMPTOM_IDS.has(symptom.id));
}

const AREA_PREFIXES: readonly CheckAreaId[] = [
  "head",
  "chest",
  "stomach",
  "pelvis",
  "back",
  "arm",
  "leg",
  "mind",
] as const;

const BODY_PART_PREFIXES: readonly BodyPartId[] = [
  "head",
  "chest",
  "stomach",
  "pelvis",
  "back",
  "arm",
  "leg",
] as const;

/** Maps any symptom ID (e.g. "stomach_cramping_mild", "head_tension") back to its body/mind area. */
export function getAreaFromSymptomId(symptomId: string): CheckAreaId | null {
  for (const area of AREA_PREFIXES) {
    if (symptomId.startsWith(`${area}_`)) return area;
  }
  return null;
}

/** Finds a symptom by ID across every body part and mind area in a localized health-check dictionary. */
export function findSymptomAcrossAreas(
  dict: ReturnType<typeof getHealthCheckTranslations>,
  symptomId: string
): SymptomChoice | null {
  for (const part of BODY_PART_PREFIXES) {
    const found = dict.symptoms[part]?.find((s) => s.id === symptomId);
    if (found) return found;
  }
  return dict.mentalSymptoms?.find((s) => s.id === symptomId) ?? null;
}

/** Symptoms that need a doctor whatever the reported intensity (never "home care"). */
const MIN_CARE_BY_SYMPTOM: Record<string, UrgencyLevel> = {
  chest_exertion: "high", // possible angina: same-day assessment
  chest_stitch: "medium",
  chest_breast_lump: "medium", // new breast/underarm lump or skin change always warrants medical exam
  pelvis_one_sided: "medium", // unilateral pelvic pain warrants clinical/ultrasound evaluation
  pelvis_urinary_burning: "medium", // suspected UTI needs urinalysis / targeted care
  pelvis_pressure_floor: "medium", // pelvic floor prolapse / persistent dyspareunia warrants gynecological exam
  head_fever: "medium",
  head_jaw_ear: "medium", // possible otitis, dental infection, or TMJ pathology
  arm_numbness: "medium",
  back_chronic: "medium",
  back_flank_kidney: "high", // suspected pyelonephritis or renal colic: same-day medical evaluation
  mind_low_mood: "medium", // persistent low mood warrants timely doctor or counsellor follow-up
};

const CARE_RANK: Record<UrgencyLevel, number> = { low: 0, medium: 1, high: 2 };
const higher = (a: UrgencyLevel, b: UrgencyLevel) => (CARE_RANK[b] > CARE_RANK[a] ? b : a);

export type UrgencyAdjustmentReason =
  | "pregnancy"
  | "age_65_plus"
  | "chronic_condition"
  | "multiple_areas";

export interface PersonalizedUrgencyResult {
  level: UrgencyLevel;
  reasons: UrgencyAdjustmentReason[];
}

/**
 * Computes the care level and explains why personal health status (age, pregnancy, existing conditions)
 * or simultaneous multi-area symptoms (e.g. headache + stomachache) escalated the orientation.
 */
export function evaluatePersonalizedUrgency(
  severity: SeverityId,
  duration: DurationId,
  symptomIds: string | string[] = [],
  forWhom: "self" | "child" = "self",
  healthProfile?: PersonalHealthProfile | null
): PersonalizedUrgencyResult {
  const ids = (Array.isArray(symptomIds) ? symptomIds : [symptomIds]).filter(Boolean);
  const reasons = new Set<UrgencyAdjustmentReason>();

  let level: UrgencyLevel = "low";
  if (severity === "severe") level = "high";
  else if (severity === "moderate" || duration === "weeks" || duration === "chronic") level = "medium";

  for (const id of ids) {
    const floor = MIN_CARE_BY_SYMPTOM[id];
    if (floor) level = higher(level, floor);
  }

  const isChild = forWhom === "child" || healthProfile?.ageBand === "under_18";
  if (isChild) {
    level = higher(level, "medium");
    if (
      severity === "moderate" &&
      ids.some((id) => id === "head_fever" || id.startsWith("chest_") || id.startsWith("stomach_"))
    ) {
      level = higher(level, "high");
    }
  }

  // Simultaneous symptoms across distinct body areas (e.g. headache + stomachache)
  const distinctAreas = new Set(
    ids.map((id) => getAreaFromSymptomId(id)).filter((area): area is CheckAreaId => Boolean(area))
  );
  if (distinctAreas.size >= 2) {
    const before = level;
    level = higher(level, "medium");
    if (
      severity === "moderate" ||
      severity === "severe" ||
      ids.some((id) => id === "head_fever" || id.startsWith("chest_"))
    ) {
      level = higher(level, "high");
    }
    if (CARE_RANK[level] > CARE_RANK[before] || distinctAreas.size >= 2) {
      reasons.add("multiple_areas");
    }
  }

  if (healthProfile?.pregnant) {
    // Pregnancy: never brushed off as home-care alone; abdominal/pelvic/chest/fever/headache/vascular signs need same-day review
    level = higher(level, "medium");
    const highRiskInPregnancy =
      severity === "moderate" ||
      severity === "severe" ||
      ids.some(
        (id) =>
          id.startsWith("stomach_") ||
          id.startsWith("pelvis_") ||
          id.startsWith("chest_") ||
          id === "head_fever" ||
          id === "head_migraine" ||
          id === "back_flank_kidney" ||
          id.startsWith("leg_")
      );
    if (highRiskInPregnancy) {
      level = higher(level, "high");
    }
    reasons.add("pregnancy");
  }

  if (healthProfile?.ageBand === "65_plus") {
    const olderAdultHighRisk =
      severity === "moderate" ||
      severity === "severe" ||
      ids.some(
        (id) =>
          id.startsWith("chest_") ||
          id === "head_fever" ||
          id.startsWith("stomach_") ||
          id === "pelvis_urinary_burning" ||
          id === "back_flank_kidney" ||
          id === "arm_numbness" ||
          id.startsWith("leg_")
      );
    if (olderAdultHighRisk) {
      level = higher(level, "high");
      reasons.add("age_65_plus");
    } else if (duration !== "today" || ids.length >= 2) {
      level = higher(level, "medium");
      reasons.add("age_65_plus");
    }
  }

  const conditions = healthProfile?.conditions ?? [];
  if (conditions.length > 0) {
    let escalated = false;
    const hasPrefix = (prefix: string) => ids.some((id) => id.startsWith(prefix));
    const hasId = (target: string) => ids.includes(target);

    if (
      conditions.includes("heart_bp") &&
      (hasPrefix("chest_") || hasPrefix("arm_") || hasPrefix("head_") || hasPrefix("leg_"))
    ) {
      level = higher(level, "high");
      escalated = true;
    }
    if (
      conditions.includes("asthma_lung") &&
      (hasPrefix("chest_") || hasId("head_fever") || hasId("head_throat_swallow"))
    ) {
      level = higher(level, "high");
      escalated = true;
    }
    if (
      conditions.includes("diabetes") &&
      (hasPrefix("stomach_") || hasId("head_fever") || hasId("pelvis_urinary_burning") || hasPrefix("leg_"))
    ) {
      level = higher(level, severity === "mild" && distinctAreas.size < 2 ? "medium" : "high");
      escalated = true;
    }
    if (
      conditions.includes("kidney_liver") &&
      (hasId("back_flank_kidney") || hasId("pelvis_urinary_burning") || hasPrefix("stomach_") || hasId("head_fever"))
    ) {
      level = higher(level, "high");
      escalated = true;
    }
    if (
      conditions.includes("immune_cancer") &&
      (hasId("head_fever") ||
        hasId("head_throat_swallow") ||
        hasId("pelvis_urinary_burning") ||
        hasPrefix("stomach_") ||
        hasPrefix("chest_"))
    ) {
      level = higher(level, "high");
      escalated = true;
    }
    if (
      conditions.includes("blood_thinners") &&
      (hasPrefix("head_") || hasPrefix("stomach_") || hasPrefix("pelvis_") || hasPrefix("leg_"))
    ) {
      level = higher(level, "high");
      escalated = true;
    }

    if (!escalated && (severity === "moderate" || distinctAreas.size >= 2)) {
      level = higher(level, distinctAreas.size >= 2 ? "high" : "medium");
      escalated = true;
    }

    if (escalated) {
      reasons.add("chronic_condition");
    }
  }

  return {
    level,
    reasons: Array.from(reasons),
  };
}

/**
 * Care level from the answers. Red-flag symptoms are handled separately as emergencies.
 * Every chosen symptom and personal health factor can raise the floor; a child is never sent to "home care" alone.
 */
export function getCareLevel(
  severity: SeverityId,
  duration: DurationId,
  symptomIds: string | string[] = [],
  forWhom: "self" | "child" = "self",
  healthProfile?: PersonalHealthProfile | null
): UrgencyLevel {
  return evaluatePersonalizedUrgency(severity, duration, symptomIds, forWhom, healthProfile).level;
}
