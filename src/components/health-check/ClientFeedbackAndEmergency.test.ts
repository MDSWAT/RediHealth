import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ASSISTANT_COPY } from "@/components/health-assistant/assistant-copy";
import { PrescriptionStructuredResult } from "@/components/health-assistant/PrescriptionStructuredResult";
import {
  buildMedicineDownloadFilename,
  buildOfflineMedicineHtml,
} from "@/components/health-assistant/prescription-download";
import {
  evaluatePersonalizedUrgency,
  findSymptomAcrossAreas,
  getCareLevel,
} from "@/components/health-check/triage-clinical-rules";
import {
  buildTriageReproductionUrl,
  parseTriageReproductionSearch,
} from "@/components/health-check/triage-permalink";
import {
  PreventiveScreeningSelector,
  SCREENING_UI,
} from "@/components/health-information/preventive-screening/PreventiveScreeningSelector";
import {
  HEALTH_PROFILE_COPY,
  formatHealthProfileSummary,
  formatUrgencyReason,
  sanitizeHealthProfile,
} from "@/lib/health-profile";
import { getHealthCheckTranslations } from "@/lib/i18n/health-check-translations";
import { LanguageContext } from "@/lib/i18n/language-context";
import { translations, type Lang } from "@/lib/i18n/translations";

const LANGS: Lang[] = ["ro", "en", "sq", "it", "hr", "rom", "ru"];
const ROOT = process.cwd();
const readSrc = (relPath: string) => readFileSync(resolve(ROOT, relPath), "utf8");

function renderWithLang(lang: Lang, element: ReturnType<typeof createElement>): string {
  return renderToStaticMarkup(
    createElement(
      LanguageContext.Provider,
      { value: { lang, t: translations[lang], setLang: () => {} } },
      element
    )
  );
}

describe("Emergency 112 top-layer dialog and banner focus regression guard", () => {
  it("renders EmergencyDialerGate and EmergencySignsModal in native top-layer <dialog> portaled to document.body", () => {
    const gateSrc = readSrc("src/components/emergency/EmergencyDialerGate.tsx");
    const signsSrc = readSrc("src/components/emergency/EmergencySignsModal.tsx");
    const cssSrc = readSrc("src/components/emergency/EmergencyOverlay.module.css");

    for (const src of [gateSrc, signsSrc]) {
      expect(src).toContain("createPortal");
      expect(src).toContain("document.body");
      expect(src).toContain("<dialog");
      expect(src).toContain("showModal");
      expect(src).not.toContain('document.body.style.overflow = "hidden"');
    }

    expect(cssSrc).toContain(".dialog:modal");
    expect(cssSrc).toContain("overscroll-behavior: contain");
    expect(cssSrc).toContain(".dialog::backdrop");
    expect(cssSrc).toContain("overflow: hidden");
    expect(cssSrc).toContain(".dialog[open]");
  });

  it("keeps Emergency? Call 112 focus ring inset inside UniversalEmergencyBanner so overflow-hidden never clips it", () => {
    const bannerSrc = readSrc("src/components/layout/UniversalEmergencyBanner.tsx");
    expect(bannerSrc).toContain("focus-visible:ring-2 focus-visible:ring-inset");
    expect(bannerSrc).not.toContain("focus-visible:outline-offset-1");
    expect(bannerSrc).not.toContain("-ml-1.5");
  });
});

describe("Offline medicine information download", () => {
  it.each(LANGS)("renders the Download button next to Print and generates a self-contained offline HTML file in %s", (lang) => {
    const copy = ASSISTANT_COPY[lang].result;
    expect(copy.download.length).toBeGreaterThan(2);
    expect(copy.downloadAria.length).toBeGreaterThan(10);
    expect(copy.downloaded.length).toBeGreaterThan(2);
    expect(copy.download).not.toContain("&");
    expect(copy.downloadAria).not.toContain("&");

    const html = renderWithLang(
      lang,
      createElement(PrescriptionStructuredResult, {
        mode: "photo",
        aiMessage: "Take after food.",
        medicines: [
          {
            name: "Paracetamol",
            strength: "500 mg",
            morning: "1",
            evening: "1",
            foodTiming: "after_meal",
            duration: "5 days",
            warnings: ["Do not exceed daily dose."],
          },
        ],
      })
    );

    expect(html).toContain('data-testid="prescription-download-button"');
    expect(html).toContain(copy.download);
    expect(html).toContain(copy.print);

    const offlineHtml = buildOfflineMedicineHtml({
      lang,
      heading: copy.heading,
      lead: copy.lead,
      medicines: [
        {
          name: "Paracetamol <script>alert(1)</script>",
          strength: "500 mg",
          morning: "1",
          evening: "1",
          warnings: ["Ask pharmacist if unsure."],
        },
      ],
      explanationBlocks: ["Clear guidance."],
      safetyRules: ["Confirm with your pharmacist."],
      resultCopy: copy,
      savedDateLabel: "Saved",
      dateStr: "2026-12-01",
      medicineColLabel: "Medicine",
      notesColLabel: "Notes",
      footerNotice: "Confirm with your pharmacist.",
      deriveTimeSlots: (m) => ({
        morning: m.morning,
        midday: m.midday,
        evening: m.evening,
        bedtime: m.bedtime,
      }),
    });

    expect(offlineHtml).toContain("<!doctype html>");
    expect(offlineHtml).toContain(`<html lang="${lang}">`);
    expect(offlineHtml).not.toContain("<script>alert(1)</script>");
    expect(offlineHtml).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(offlineHtml).not.toContain("http://");
    expect(offlineHtml).not.toContain("https://");
  });

  it("builds a clean ASCII filename from the first medicine name", () => {
    const filename = buildMedicineDownloadFilename(
      [{ name: "Nurofen Forte 400 mg" }],
      new Date(2026, 11, 1)
    );
    expect(filename).toBe("redihealth-nurofen-forte-400-mg-2026-12-01.html");
  });
});

describe("Personalized health status and multi-symptom cross-area triage", () => {
  it("escalates care level for pregnancy, age 65+, chronic conditions, and simultaneous multi-area symptoms (headache + stomachache)", () => {
    // Baseline: mild tension headache today -> low
    expect(getCareLevel("mild", "today", ["head_tension"], "self")).toBe("low");

    // Multiple simultaneous symptoms across two different areas: headache + stomachache -> at least medium, and moderate -> high
    const multiMild = evaluatePersonalizedUrgency(
      "mild",
      "today",
      ["head_tension", "stomach_cramping_mild"],
      "self"
    );
    expect(multiMild.level).toBe("medium");
    expect(multiMild.reasons).toContain("multiple_areas");

    const multiModerate = evaluatePersonalizedUrgency(
      "moderate",
      "today",
      ["head_tension", "stomach_cramping_mild"],
      "self"
    );
    expect(multiModerate.level).toBe("high");
    expect(multiModerate.reasons).toContain("multiple_areas");

    // Pregnancy: mild tension headache -> medium; stomach pain -> high
    const pregHead = evaluatePersonalizedUrgency("mild", "today", ["head_tension"], "self", {
      ageBand: "18_39",
      pregnant: true,
      conditions: [],
    });
    expect(pregHead.level).toBe("medium");
    expect(pregHead.reasons).toContain("pregnancy");

    const pregStomach = evaluatePersonalizedUrgency("mild", "today", ["stomach_cramping_mild"], "self", {
      ageBand: "18_39",
      pregnant: true,
      conditions: [],
    });
    expect(pregStomach.level).toBe("high");
    expect(pregStomach.reasons).toContain("pregnancy");

    // Age 65+ with stomach symptom -> high
    const olderAdult = evaluatePersonalizedUrgency("mild", "today", ["stomach_cramping_mild"], "self", {
      ageBand: "65_plus",
      pregnant: false,
      conditions: [],
    });
    expect(olderAdult.level).toBe("high");
    expect(olderAdult.reasons).toContain("age_65_plus");

    // Existing chronic condition: heart/BP + mild chest/head symptom -> high
    const heartRisk = evaluatePersonalizedUrgency("mild", "today", ["head_tension"], "self", {
      ageBand: "40_64",
      pregnant: false,
      conditions: ["heart_bp"],
    });
    expect(heartRisk.level).toBe("high");
    expect(heartRisk.reasons).toContain("chronic_condition");
  });

  it("round-trips cross-area extra symptoms (headache + stomachache) and health profile through permalink URLs", () => {
    const url = buildTriageReproductionUrl("https://redihealth.org", "en", {
      part: "head",
      symptomId: "head_tension",
      extraSymptomIds: ["stomach_cramping_mild"],
      severity: "moderate",
      duration: "today",
      forWhom: "self",
      bodyProfile: "female",
      healthProfile: {
        ageBand: "18_39",
        pregnant: true,
        conditions: ["diabetes"],
      },
    });

    const parsed = parseTriageReproductionSearch(new URL(url).search, "en");
    expect(parsed).not.toBeNull();
    expect(parsed?.part).toBe("head");
    expect(parsed?.symptomId).toBe("head_tension");
    expect(parsed?.extraSymptomIds).toEqual(["stomach_cramping_mild"]);
    expect(parsed?.healthProfile).toEqual({
      ageBand: "18_39",
      pregnant: true,
      conditions: ["diabetes"],
    });

    const dict = getHealthCheckTranslations("ro");
    expect(findSymptomAcrossAreas(dict, "stomach_cramping_mild")).not.toBeNull();
    expect(findSymptomAcrossAreas(dict, "head_tension")).not.toBeNull();
  });

  it("keeps all 7 locales of HEALTH_PROFILE_COPY complete, free of ampersands, and valid", () => {
    for (const lang of LANGS) {
      const copy = HEALTH_PROFILE_COPY[lang];
      expect(copy.compactTitle.length).toBeGreaterThan(5);
      expect(copy.accountTitle.length).toBeGreaterThan(5);
      expect(copy.urgencyReasonsHeading.length).toBeGreaterThan(5);
      const profile = sanitizeHealthProfile({
        ageBand: "65_plus",
        pregnant: false,
        conditions: ["diabetes", "blood_thinners"],
      });
      const summary = formatHealthProfileSummary(profile, lang);
      expect(summary).toContain(copy.ageOptions["65_plus"]);
      expect(summary).toContain(copy.conditions.diabetes);
      const chronicReason = formatUrgencyReason("chronic_condition", lang, profile);
      expect(chronicReason).toContain(copy.conditions.diabetes);
      expect(chronicReason).toContain(copy.conditions.blood_thinners);
      for (const reasonText of Object.values(copy.urgencyReasons)) {
        expect(reasonText.length).toBeLessThan(80);
        expect(reasonText).not.toMatch(/prompt|verificate|checked promptly|tempestivamente/i);
      }
      const flat = JSON.stringify(copy);
      expect(flat).not.toContain("&");
      expect(flat).not.toContain("\u00b7");
      expect(flat).not.toMatch(/\bsafer\b|mai sigur|më e sigurt|più sicuro|più prudente|sigurnije|maj siguro|безопаснее/i);
    }
    expect(JSON.stringify(HEALTH_PROFILE_COPY.sq).toLowerCase()).not.toContain("ndërmjetës");
  });

  it("renders personalized urgency reasons inside the single care panel without nested yellow cards or dangling mobile +N breadcrumb", () => {
    const explorerSrc = readSrc("src/components/health-check/HealthCheckExplorer.tsx");
    expect(explorerSrc).not.toContain("rounded-xl border border-amber-care-border/70 bg-amber-care-soft/75");
    expect(explorerSrc).not.toContain("rounded-xl bg-amber-care-soft/80");
    expect(explorerSrc).toContain('data-testid="personalized-urgency-reasons"');
    expect(explorerSrc).not.toContain("label: `+${extraSymptoms.length}`");
    expect(explorerSrc).toContain("overflow-x-auto [scrollbar-width:none]");
    expect(explorerSrc).toContain("<MediatorRequestModal");
    expect(explorerSrc).toContain("setMediatorModalOpen(true)");
  });
});

describe("Preventive screening checklist clarity and mediator booking option", () => {
  it.each(LANGS)("replaces ambiguous 'On my list' with explicit appointment reminder wording and mediator CTA in %s", (lang) => {
    const ui = SCREENING_UI[lang];
    expect(ui.needAppointmentFor).toContain("{title}");
    expect(ui.reminderOnlyNote.length).toBeGreaterThan(15);
    expect(ui.bookWithMediator.length).toBeGreaterThan(5);
    expect(JSON.stringify(ui)).not.toContain("&");
    expect(JSON.stringify(ui)).not.toContain("\u00b7");

    const html = renderToStaticMarkup(createElement(PreventiveScreeningSelector, { lang }));
    expect(html).toContain('data-testid="screening-reminder-disclaimer"');
    expect(html).toContain(ui.reminderOnlyNote);
    expect(html).toContain(ui.bookWithMediator);
    expect(html).toContain(`href="/${lang}/mediatori#solicita"`);
    expect(html).not.toContain("On my list");
    expect(html).not.toContain("În lista mea");
  });

  it("uses mediator and never ndërmjetës in Albanian screening UI", () => {
    expect(SCREENING_UI.sq.bookWithMediator.toLowerCase()).toContain("mediator");
    expect(JSON.stringify(SCREENING_UI.sq).toLowerCase()).not.toContain("ndërmjetës");
  });
});
