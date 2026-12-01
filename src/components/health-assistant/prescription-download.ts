import type { AssistantCopy } from "@/components/health-assistant/assistant-copy";
import type { PrescribedMedicineItem } from "@/lib/health-assistant";
import type { Lang } from "@/lib/i18n/translations";
import { PALETTE } from "@/lib/palette-constants";

export interface OfflineMedicineTimeSlots {
  morning?: string;
  midday?: string;
  evening?: string;
  bedtime?: string;
}

export interface OfflineMedicineSheetInput {
  lang: Lang;
  heading: string;
  lead: string;
  medicines: PrescribedMedicineItem[];
  explanationBlocks: string[];
  transcript?: string;
  transcriptHeading?: string;
  nameNotice?: string;
  safetyRules: string[];
  resultCopy: AssistantCopy["result"];
  savedDateLabel: string;
  dateStr: string;
  medicineColLabel: string;
  notesColLabel: string;
  footerNotice: string;
  deriveTimeSlots: (med: PrescribedMedicineItem) => OfflineMedicineTimeSlots;
}

const OFFLINE_SAVED_LABEL: Record<Lang, { savedOn: string; offlineHint: string }> = {
  ro: {
    savedOn: "Salvat offline pe",
    offlineHint: "Acest fișier funcționează fără internet pe telefon sau calculator.",
  },
  en: {
    savedOn: "Saved offline on",
    offlineHint: "This file works without internet on your phone or computer.",
  },
  sq: {
    savedOn: "Ruajtur pa internet më",
    offlineHint: "Ky skedar funksionon pa internet në telefon ose kompjuter.",
  },
  it: {
    savedOn: "Salvato offline il",
    offlineHint: "Questo file funziona senza internet sul telefono o sul computer.",
  },
  hr: {
    savedOn: "Spremljeno izvan mreže",
    offlineHint: "Ova datoteka radi bez interneta na telefonu ili računalu.",
  },
  rom: {
    savedOn: "Arakhlo bi internetosko po",
    offlineHint: "Kadava fajlo kerel buchi bi internetosko pe telefono vaj kompjuteri.",
  },
  ru: {
    savedOn: "Сохранено для чтения без интернета",
    offlineHint: "Этот файл открывается без интернета на телефоне или компьютере.",
  },
};

export function getOfflineSavedCopy(lang: Lang) {
  return OFFLINE_SAVED_LABEL[lang] ?? OFFLINE_SAVED_LABEL.ro;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch
  );
}

/**
 * Generates a clean ASCII filename for offline medicine information.
 */
export function buildMedicineDownloadFilename(
  medicines: PrescribedMedicineItem[],
  date: Date = new Date()
): string {
  const isoDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
  const firstName = medicines[0]?.name?.trim() ?? "";
  const slug = firstName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return slug ? `redihealth-${slug}-${isoDate}.html` : `redihealth-medicines-${isoDate}.html`;
}

/**
 * Builds a completely self-contained offline HTML document (zero external fonts, images, or scripts)
 * that opens cleanly offline on phones and computers and prints neatly on paper.
 */
export function buildOfflineMedicineHtml(input: OfflineMedicineSheetInput): string {
  const {
    lang,
    heading,
    lead,
    medicines,
    explanationBlocks,
    transcript,
    transcriptHeading,
    nameNotice,
    safetyRules,
    resultCopy,
    savedDateLabel,
    dateStr,
    medicineColLabel,
    notesColLabel,
    footerNotice,
    deriveTimeSlots,
  } = input;

  const offlineMeta = getOfflineSavedCopy(lang);
  const hasScheduleTable = medicines.some((med) => {
    const slots = deriveTimeSlots(med);
    return Boolean(slots.morning || slots.midday || slots.evening || slots.bedtime);
  });

  const scheduleRowsHtml = hasScheduleTable
    ? medicines
        .map((med) => {
          const slots = deriveTimeSlots(med);
          const notes = [
            med.foodTiming && med.foodTiming !== "any" ? resultCopy.foodTiming[med.foodTiming] : null,
            med.duration ? resultCopy.durationLabel(med.duration) : null,
            ...(med.warnings ?? []),
          ].filter((item): item is string => Boolean(item));
          return `<tr>
            <td><strong>${escapeHtml(med.name)}${med.strength ? ` (${escapeHtml(med.strength)})` : ""}</strong>${
              med.purpose ? `<div class="muted">${escapeHtml(med.purpose)}</div>` : ""
            }</td>
            <td class="slot">${escapeHtml(slots.morning || "—")}</td>
            <td class="slot">${escapeHtml(slots.midday || "—")}</td>
            <td class="slot">${escapeHtml(slots.evening || "—")}</td>
            <td class="slot">${escapeHtml(slots.bedtime || "—")}</td>
            <td>${notes.length > 0 ? notes.map((n) => `<div>${escapeHtml(n)}</div>`).join("") : "—"}</td>
          </tr>`;
        })
        .join("")
    : "";

  const medicinesHtml = medicines
    .map((med) => {
      const slots = deriveTimeSlots(med);
      const hasSlots = Boolean(slots.morning || slots.midday || slots.evening || slots.bedtime);
      const distinctActive =
        med.activeIngredient &&
        med.activeIngredient.trim().toLowerCase() !== med.name.trim().toLowerCase()
          ? med.activeIngredient.trim()
          : "";

      const metaParts = [
        med.strength ? `${resultCopy.strengthLabel}: ${med.strength}` : "",
        distinctActive ? `${resultCopy.activeIngredientLabel}: ${distinctActive}` : "",
        med.form ? `${resultCopy.formLabel}: ${med.form}` : "",
      ].filter(Boolean);

      const slotsGrid = hasSlots
        ? `<div class="slots">
            <div class="slot-box"><span>${escapeHtml(resultCopy.scheduleSlots.morning)}</span><strong>${escapeHtml(
              slots.morning || "—"
            )}</strong></div>
            <div class="slot-box"><span>${escapeHtml(resultCopy.scheduleSlots.midday)}</span><strong>${escapeHtml(
              slots.midday || "—"
            )}</strong></div>
            <div class="slot-box"><span>${escapeHtml(resultCopy.scheduleSlots.evening)}</span><strong>${escapeHtml(
              slots.evening || "—"
            )}</strong></div>
            <div class="slot-box"><span>${escapeHtml(resultCopy.scheduleSlots.bedtime)}</span><strong>${escapeHtml(
              slots.bedtime || "—"
            )}</strong></div>
          </div>`
        : "";

      const foodAndDuration = [
        med.foodTiming && med.foodTiming !== "any" ? resultCopy.foodTimingSentence[med.foodTiming] : "",
        med.duration ? resultCopy.durationSentence(med.duration) : "",
      ]
        .filter(Boolean)
        .join(" ");

      const warningsHtml =
        med.warnings && med.warnings.length > 0
          ? `<div class="warn"><ul>${med.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul></div>`
          : "";

      const benefitHtml = med.benefitTimeline
        ? `<div class="section-line"><strong>${escapeHtml(resultCopy.benefitTimelineLabel)}:</strong> ${escapeHtml(
            med.benefitTimeline
          )}</div>`
        : "";

      const sideEffectsHtml =
        med.sideEffects && med.sideEffects.length > 0
          ? `<div class="section-line"><strong>${escapeHtml(resultCopy.sideEffectsLabel)}:</strong><ul>${med.sideEffects
              .map((ef) => `<li>${escapeHtml(ef)}</li>`)
              .join("")}</ul></div>`
          : "";

      const stoppingHtml = med.stoppingGuidance
        ? `<div class="warn"><strong>${escapeHtml(resultCopy.stoppingGuidanceLabel)}:</strong> ${escapeHtml(
            med.stoppingGuidance
          )}</div>`
        : "";

      return `<article class="card">
        <h3>${escapeHtml(med.name)}</h3>
        ${metaParts.length > 0 ? `<p class="meta-line">${escapeHtml(metaParts.join(", "))}</p>` : ""}
        ${med.purpose ? `<p>${escapeHtml(med.purpose)}</p>` : ""}
        ${slotsGrid}
        ${foodAndDuration ? `<p class="care-line">${escapeHtml(foodAndDuration)}</p>` : ""}
        ${warningsHtml}
        ${benefitHtml}
        ${sideEffectsHtml}
        ${stoppingHtml}
      </article>`;
    })
    .join("");

  const explanationHtml =
    explanationBlocks.length > 0
      ? `<section class="block">
          <h2>${escapeHtml(resultCopy.assistantHeading)}</h2>
          ${explanationBlocks.map((b) => `<p class="note-box">${escapeHtml(b)}</p>`).join("")}
        </section>`
      : "";

  const transcriptHtml = transcript
    ? `<section class="block">
        <h2>${escapeHtml(transcriptHeading || resultCopy.transcriptHeading)}</h2>
        <pre>${escapeHtml(transcript)}</pre>
      </section>`
    : "";

  const rulesHtml =
    safetyRules.length > 0
      ? `<section class="block rules">
          <h2>${escapeHtml(resultCopy.rulesHeading)}</h2>
          <ol>${safetyRules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join("")}</ol>
        </section>`
      : "";

  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(heading)} — RediHealth</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 20px 16px 36px;
    background: ${PALETTE.card};
    color: ${PALETTE.obsidianNavy};
    font: 16px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  main { max-width: 780px; margin: 0 auto; }
  header {
    padding-bottom: 14px;
    border-bottom: 2px solid ${PALETTE.obsidianNavy};
  }
  .brand { font-size: 14px; font-weight: 700; color: ${PALETTE.primary}; }
  h1 { margin: 6px 0 6px; font-size: 24px; line-height: 1.25; }
  h2 { margin: 24px 0 10px; font-size: 18px; line-height: 1.3; }
  h3 { margin: 0 0 6px; font-size: 18px; line-height: 1.3; }
  .lead { margin: 0; color: ${PALETTE.mutedForeground}; }
  .saved-meta { margin: 8px 0 0; font-size: 14px; color: ${PALETTE.mutedForeground}; }
  .notice {
    margin-top: 16px;
    padding: 12px 14px;
    border: 1px solid #d97706;
    border-radius: 10px;
    background: #fffbeb;
    font-weight: 500;
  }
  .card {
    margin-top: 14px;
    padding: 16px;
    border: 1px solid ${PALETTE.border};
    border-radius: 12px;
    background: #ffffff;
    break-inside: avoid;
  }
  .meta-line { margin: 0 0 8px; font-size: 15px; color: ${PALETTE.mutedForeground}; font-weight: 500; }
  .slots {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 12px;
  }
  @media (min-width: 560px) {
    .slots { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  .slot-box {
    padding: 10px;
    border: 1px solid ${PALETTE.border};
    border-radius: 8px;
    background: ${PALETTE.surfaceSubtle};
  }
  .slot-box span { display: block; font-size: 13px; color: ${PALETTE.mutedForeground}; }
  .slot-box strong { display: block; margin-top: 4px; font-size: 15px; }
  .care-line { margin: 12px 0 0; font-weight: 500; }
  .warn {
    margin-top: 12px;
    padding: 10px 12px;
    border: 1px solid #d97706;
    border-radius: 8px;
    background: #fffbeb;
  }
  .warn ul { margin: 0; padding-left: 20px; }
  .section-line { margin-top: 12px; padding-top: 10px; border-top: 1px solid ${PALETTE.border}; }
  .section-line ul { margin: 6px 0 0; padding-left: 20px; }
  .table-wrap { margin-top: 16px; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 15px; }
  th, td { border: 1px solid ${PALETTE.borderControl}; padding: 8px 10px; text-align: left; vertical-align: top; }
  th { background: ${PALETTE.surfaceSubtle}; font-weight: 700; }
  td.slot { text-align: center; font-weight: 700; }
  .muted { font-size: 14px; color: ${PALETTE.mutedForeground}; margin-top: 2px; }
  .note-box {
    margin: 10px 0 0;
    padding: 12px 14px;
    border: 1px solid ${PALETTE.border};
    border-radius: 10px;
    white-space: pre-line;
  }
  pre {
    margin: 10px 0 0;
    padding: 12px;
    border: 1px solid ${PALETTE.border};
    border-radius: 8px;
    background: ${PALETTE.surfaceSubtle};
    white-space: pre-wrap;
    word-break: break-word;
    font: 14px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .rules ol { margin: 8px 0 0; padding-left: 22px; }
  .rules li { margin-bottom: 6px; }
  footer {
    margin-top: 24px;
    padding-top: 12px;
    border-top: 1px solid ${PALETTE.border};
    font-size: 14px;
    color: ${PALETTE.mutedForeground};
  }
  @media print {
    body { padding: 10mm 12mm; }
  }
</style>
</head>
<body>
<main>
  <header>
    <div class="brand">RediHealth</div>
    <h1>${escapeHtml(heading)}</h1>
    <p class="lead">${escapeHtml(lead)}</p>
    <p class="saved-meta">${escapeHtml(savedDateLabel || offlineMeta.savedOn)}: ${escapeHtml(dateStr)} — ${escapeHtml(
      offlineMeta.offlineHint
    )}</p>
  </header>
  ${nameNotice ? `<div class="notice">${escapeHtml(nameNotice)}</div>` : ""}
  ${
    hasScheduleTable
      ? `<div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(medicineColLabel)}</th>
                <th>${escapeHtml(resultCopy.scheduleSlots.morning)}</th>
                <th>${escapeHtml(resultCopy.scheduleSlots.midday)}</th>
                <th>${escapeHtml(resultCopy.scheduleSlots.evening)}</th>
                <th>${escapeHtml(resultCopy.scheduleSlots.bedtime)}</th>
                <th>${escapeHtml(notesColLabel)}</th>
              </tr>
            </thead>
            <tbody>${scheduleRowsHtml}</tbody>
          </table>
        </div>`
      : ""
  }
  ${medicinesHtml}
  ${explanationHtml}
  ${transcriptHtml}
  ${rulesHtml}
  <footer>${escapeHtml(footerNotice)}</footer>
</main>
</body>
</html>`;
}

/**
 * Triggers a client-side download of the self-contained offline HTML medicine sheet.
 */
export function downloadOfflineMedicineSheet(input: OfflineMedicineSheetInput): string {
  const html = buildOfflineMedicineHtml(input);
  const filename = buildMedicineDownloadFilename(input.medicines);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Keep object URL alive briefly for iOS Safari / mobile WebViews before revoking.
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return filename;
}
