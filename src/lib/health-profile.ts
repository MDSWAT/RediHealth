import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/i18n/translations";

export type AgeBandId = "under_18" | "18_39" | "40_64" | "65_plus";

export type HealthConditionId =
  | "heart_bp"
  | "diabetes"
  | "asthma_lung"
  | "kidney_liver"
  | "immune_cancer"
  | "blood_thinners";

export interface PersonalHealthProfile {
  ageBand: AgeBandId | null;
  pregnant: boolean;
  conditions: HealthConditionId[];
}

export const AGE_BANDS: readonly AgeBandId[] = ["under_18", "18_39", "40_64", "65_plus"] as const;

export const HEALTH_CONDITIONS: readonly HealthConditionId[] = [
  "heart_bp",
  "diabetes",
  "asthma_lung",
  "kidney_liver",
  "immune_cancer",
  "blood_thinners",
] as const;

export const EMPTY_HEALTH_PROFILE: PersonalHealthProfile = {
  ageBand: null,
  pregnant: false,
  conditions: [],
};

const VALID_AGE_BANDS = new Set<string>(AGE_BANDS);
const VALID_CONDITIONS = new Set<string>(HEALTH_CONDITIONS);

const STORAGE_KEY = "rh:personal-health-profile";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedProfile: PersonalHealthProfile = EMPTY_HEALTH_PROFILE;

export function sanitizeHealthProfile(raw: unknown): PersonalHealthProfile {
  if (!raw || typeof raw !== "object") return EMPTY_HEALTH_PROFILE;
  const obj = raw as Record<string, unknown>;
  const ageBand =
    typeof obj.ageBand === "string" && VALID_AGE_BANDS.has(obj.ageBand)
      ? (obj.ageBand as AgeBandId)
      : null;
  const pregnant = obj.pregnant === true;
  const conditions = Array.isArray(obj.conditions)
    ? Array.from(
        new Set(
          obj.conditions.filter(
            (item): item is HealthConditionId =>
              typeof item === "string" && VALID_CONDITIONS.has(item)
          )
        )
      )
    : [];
  if (!ageBand && !pregnant && conditions.length === 0) return EMPTY_HEALTH_PROFILE;
  return { ageBand, pregnant, conditions };
}

export function hasPersonalHealthProfile(profile?: PersonalHealthProfile | null): boolean {
  if (!profile) return false;
  return Boolean(profile.ageBand || profile.pregnant || profile.conditions.length > 0);
}

export function readPersonalHealthProfile(): PersonalHealthProfile {
  if (typeof window === "undefined") return EMPTY_HEALTH_PROFILE;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    if (!raw) {
      cachedProfile = EMPTY_HEALTH_PROFILE;
    } else {
      try {
        cachedProfile = sanitizeHealthProfile(JSON.parse(raw));
      } catch {
        cachedProfile = EMPTY_HEALTH_PROFILE;
      }
    }
  }
  return cachedProfile;
}

export function writePersonalHealthProfile(next: PersonalHealthProfile): void {
  const clean = sanitizeHealthProfile(next);
  try {
    if (!hasPersonalHealthProfile(clean)) {
      window.localStorage.removeItem(STORAGE_KEY);
      cachedRaw = null;
      cachedProfile = EMPTY_HEALTH_PROFILE;
    } else {
      const serialized = JSON.stringify(clean);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedProfile = clean;
    }
  } catch {
    cachedProfile = clean;
  }
  listeners.forEach((listener) => listener());
}

export function clearPersonalHealthProfile(): void {
  writePersonalHealthProfile(EMPTY_HEALTH_PROFILE);
}

function subscribeHealthProfile(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function usePersonalHealthProfile() {
  const profile = useSyncExternalStore(
    subscribeHealthProfile,
    readPersonalHealthProfile,
    () => EMPTY_HEALTH_PROFILE
  );
  return {
    profile,
    saveProfile: writePersonalHealthProfile,
    clearProfile: clearPersonalHealthProfile,
    hasProfile: hasPersonalHealthProfile(profile),
  };
}

export interface HealthProfileCopy {
  compactTitle: string;
  compactHint: string;
  accountTitle: string;
  accountLead: string;
  privacyNote: string;
  ageLabel: string;
  ageOptions: Record<AgeBandId, string>;
  pregnancyLabel: string;
  pregnancyCheckbox: string;
  conditionsLabel: string;
  conditions: Record<HealthConditionId, string>;
  savedNotice: string;
  clearButton: string;
  useInSymptomCheck: string;
  summaryRowLabel: string;
  pregnantBadge: string;
  urgencyReasons: {
    pregnancy: string;
    age_65_plus: string;
    chronic_condition: string;
    multiple_areas: string;
  };
}

export const HEALTH_PROFILE_COPY: Record<Lang, HealthProfileCopy> = {
  ro: {
    compactTitle: "Starea ta de sănătate (opțional)",
    compactHint: "Vârsta, sarcina sau bolile cronice ajută la o orientare mai precisă.",
    accountTitle: "Starea ta de sănătate pentru verificarea simptomelor",
    accountLead:
      "Completează vârsta, sarcina sau afecțiunile existente. Verificarea simptomelor va adapta nivelul de urgență pentru situația ta.",
    privacyNote: "Aceste informații rămân salvate doar pe dispozitivul tău și pot fi șterse oricând.",
    ageLabel: "Grupa de vârstă",
    ageOptions: {
      under_18: "Sub 18 ani",
      "18_39": "18–39 ani",
      "40_64": "40–64 ani",
      "65_plus": "65 ani și peste",
    },
    pregnancyLabel: "Sarcină",
    pregnancyCheckbox: "Sunt însărcinată",
    conditionsLabel: "Afecțiuni sau tratamente existente",
    conditions: {
      heart_bp: "Boală de inimă sau tensiune mare",
      diabetes: "Diabet",
      asthma_lung: "Astm sau boală de plămâni",
      kidney_liver: "Boală de rinichi sau ficat",
      immune_cancer: "Imunitate scăzută sau tratament oncologic",
      blood_thinners: "Tratament anticoagulant",
    },
    savedNotice: "Salvat pe acest dispozitiv pentru verificările următoare.",
    clearButton: "Șterge",
    useInSymptomCheck: "Verifică simptomele cu acest profil",
    summaryRowLabel: "Context de sănătate",
    pregnantBadge: "Sarcină",
    urgencyReasons: {
      pregnancy:
        "Deoarece ești însărcinată, aceste simptome trebuie verificate prompt de medic sau de moașă.",
      age_65_plus:
        "La vârsta de 65 de ani și peste, simptomele necesită un consult medical prompt. Nu aștepta să vezi dacă trec de la sine.",
      chronic_condition:
        "Din cauza afecțiunilor sau tratamentelor tale existente, aceste simptome trebuie verificate prompt de un medic.",
      multiple_areas:
        "Ai raportat simptome în mai multe zone ale corpului în același timp. Mergi mai devreme la medic pentru a fi evaluate împreună.",
    },
  },
  en: {
    compactTitle: "Your health status (optional)",
    compactHint: "Age, pregnancy or existing conditions help adapt the urgency guidance.",
    accountTitle: "Your health status for symptom checks",
    accountLead:
      "Add your age group, pregnancy status or existing health conditions so symptom checks adapt urgency to your situation.",
    privacyNote: "Saved only on this device. You can change or clear it at any time.",
    ageLabel: "Age group",
    ageOptions: {
      under_18: "Under 18",
      "18_39": "18–39 years",
      "40_64": "40–64 years",
      "65_plus": "65 and older",
    },
    pregnancyLabel: "Pregnancy",
    pregnancyCheckbox: "Currently pregnant",
    conditionsLabel: "Existing health conditions or treatments",
    conditions: {
      heart_bp: "Heart condition or high blood pressure",
      diabetes: "Diabetes",
      asthma_lung: "Asthma or lung condition",
      kidney_liver: "Kidney or liver condition",
      immune_cancer: "Weakened immunity or cancer treatment",
      blood_thinners: "Taking blood thinners",
    },
    savedNotice: "Saved on this device for your symptom checks.",
    clearButton: "Clear",
    useInSymptomCheck: "Check symptoms with this profile",
    summaryRowLabel: "Health context",
    pregnantBadge: "Pregnant",
    urgencyReasons: {
      pregnancy:
        "Because you are pregnant, have these symptoms checked promptly by a doctor or midwife.",
      age_65_plus:
        "At age 65 or older, symptoms need a prompt medical check. Do not wait to see if they pass.",
      chronic_condition:
        "Because of your existing health conditions or treatments, have these symptoms checked promptly by a doctor.",
      multiple_areas:
        "You reported symptoms in more than one area of the body at the same time. See a doctor sooner to have them checked together.",
    },
  },
  sq: {
    compactTitle: "Gjendja jote shëndetësore (opsionale)",
    compactHint: "Mosha, shtatzënia ose sëmundjet ekzistuese ndihmojnë në një orientim më të saktë.",
    accountTitle: "Gjendja jote shëndetësore për kontrollin e simptomave",
    accountLead:
      "Plotëso grupmoshën, shtatzëninë ose gjendjet ekzistuese shëndetësore që kontrolli i simptomave të përshtasë urgjencën.",
    privacyNote: "Ruhet vetëm në këtë pajisje. Mund ta ndryshosh ose fshish në çdo kohë.",
    ageLabel: "Grupmosha",
    ageOptions: {
      under_18: "Nën 18 vjeç",
      "18_39": "18–39 vjeç",
      "40_64": "40–64 vjeç",
      "65_plus": "65 vjeç e lart",
    },
    pregnancyLabel: "Shtatzënia",
    pregnancyCheckbox: "Jam shtatzënë",
    conditionsLabel: "Gjendje shëndetësore ose trajtime ekzistuese",
    conditions: {
      heart_bp: "Sëmundje zemre ose tension i lartë",
      diabetes: "Diabet",
      asthma_lung: "Astmë ose sëmundje e mushkërive",
      kidney_liver: "Sëmundje e veshkave ose mëlçisë",
      immune_cancer: "Imunitet i dobësuar ose trajtim onkologjik",
      blood_thinners: "Marr hollues gjaku",
    },
    savedNotice: "Ruajtur në këtë pajisje për kontrollet e ardhshme.",
    clearButton: "Fshij",
    useInSymptomCheck: "Kontrollo simptomat me këtë profil",
    summaryRowLabel: "Konteksti shëndetësor",
    pregnantBadge: "Shtatzënë",
    urgencyReasons: {
      pregnancy:
        "Meqë je shtatzënë, kontrolloji këto simptoma sa më shpejt te mjeku ose mamia.",
      age_65_plus:
        "Në moshën 65 vjeç e lart, simptomat kërkojnë kontroll të shpejtë mjekësor. Mos prit të shohësh nëse kalojnë vetë.",
      chronic_condition:
        "Për shkak të gjendjeve ose trajtimeve të tua ekzistuese, kontrolloji këto simptoma sa më shpejt te mjeku.",
      multiple_areas:
        "Ke raportuar simptoma në më shumë se një zonë të trupit në të njëjtën kohë. Shko më herët te mjeku për t'i kontrolluar bashkë.",
    },
  },
  it: {
    compactTitle: "Il tuo stato di salute (facoltativo)",
    compactHint: "Età, gravidanza o patologie esistenti aiutano a regolare il livello di urgenza.",
    accountTitle: "Il tuo stato di salute per il controllo dei sintomi",
    accountLead:
      "Inserisci fascia di età, gravidanza o condizioni di salute esistenti per ricevere un orientamento più adatto a te.",
    privacyNote: "Salvato solo su questo dispositivo. Puoi modificarlo o cancellarlo quando vuoi.",
    ageLabel: "Fascia di età",
    ageOptions: {
      under_18: "Sotto i 18 anni",
      "18_39": "18–39 anni",
      "40_64": "40–64 anni",
      "65_plus": "65 anni e oltre",
    },
    pregnancyLabel: "Gravidanza",
    pregnancyCheckbox: "Sono in gravidanza",
    conditionsLabel: "Condizioni di salute o terapie esistenti",
    conditions: {
      heart_bp: "Problemi cardiaci o pressione alta",
      diabetes: "Diabete",
      asthma_lung: "Asma o problemi polmonari",
      kidney_liver: "Problemi ai reni o al fegato",
      immune_cancer: "Difese basse o terapia oncologica",
      blood_thinners: "Terapia anticoagulante",
    },
    savedNotice: "Salvato su questo dispositivo per i tuoi controlli.",
    clearButton: "Cancella",
    useInSymptomCheck: "Controlla i sintomi con questo profilo",
    summaryRowLabel: "Contesto di salute",
    pregnantBadge: "Gravidanza",
    urgencyReasons: {
      pregnancy:
        "Poiché sei in gravidanza, fai controllare questi sintomi tempestivamente dal medico o dall'ostetrica.",
      age_65_plus:
        "A partire dai 65 anni, i sintomi richiedono un controllo medico tempestivo. Non aspettare che passino da soli.",
      chronic_condition:
        "A causa delle tue condizioni di salute o terapie esistenti, fai controllare questi sintomi tempestivamente da un medico.",
      multiple_areas:
        "Hai segnalato sintomi in più parti del corpo nello stesso momento. Rivolgiti prima a un medico per farli valutare insieme.",
    },
  },
  hr: {
    compactTitle: "Tvoje zdravstveno stanje (nije obavezno)",
    compactHint: "Dob, trudnoća ili postojeće bolesti pomažu prilagoditi hitnost preporuke.",
    accountTitle: "Tvoje zdravstveno stanje za provjeru simptoma",
    accountLead:
      "Unesi dobnu skupinu, trudnoću ili postojeća zdravstvena stanja kako bi provjera simptoma prilagodila preporuku.",
    privacyNote: "Sprema se samo na ovom uređaju. Možeš promijeniti ili obrisati u bilo kojem trenutku.",
    ageLabel: "Dobna skupina",
    ageOptions: {
      under_18: "Ispod 18 godina",
      "18_39": "18–39 godina",
      "40_64": "40–64 godine",
      "65_plus": "65 godina i više",
    },
    pregnancyLabel: "Trudnoća",
    pregnancyCheckbox: "Trudna sam",
    conditionsLabel: "Postojeće bolesti ili terapije",
    conditions: {
      heart_bp: "Srčana bolest ili visok tlak",
      diabetes: "Dijabetes",
      asthma_lung: "Astma ili bolest pluća",
      kidney_liver: "Bolest bubrega ili jetre",
      immune_cancer: "Oslabljen imunitet ili onkološka terapija",
      blood_thinners: "Lijekovi za razrjeđivanje krvi",
    },
    savedNotice: "Spremljeno na ovom uređaju za tvoje provjere simptoma.",
    clearButton: "Obriši",
    useInSymptomCheck: "Provjeri simptome s ovim profilom",
    summaryRowLabel: "Zdravstveni kontekst",
    pregnantBadge: "Trudnoća",
    urgencyReasons: {
      pregnancy:
        "Budući da si trudna, ove simptome treba što prije provjeriti liječnik ili primalja.",
      age_65_plus:
        "U dobi od 65 godina i više simptome treba pravodobno pregledati liječnik. Nemoj čekati da prođu sami.",
      chronic_condition:
        "Zbog tvojih postojećih bolesti ili terapija, ove simptome treba što prije provjeriti liječnik.",
      multiple_areas:
        "Prijavio ili prijavila si simptome u više dijelova tijela istovremeno. Javi se liječniku ranije kako bi se procijenili zajedno.",
    },
  },
  rom: {
    compactTitle: "Tiro sastipnasko stato (te manges)",
    compactHint: "Bersha, khamnimos vaj purane nasvalimata azhutin te del pes maj chachi orientacia.",
    accountTitle: "Tiro sastipnasko stato vash o dikhimos le simptomengo",
    accountLead:
      "Thov che bersha, khamnimos vaj purane nasvalimata te shaj o dikhimos le simptomengo te sikavel i chachi urgencia.",
    privacyNote: "Arakhel pes numa pe tiro telefono vaj kompjuteri. Shaj paruves vaj khoses kana manges.",
    ageLabel: "Bersha",
    ageOptions: {
      under_18: "Telal 18 bersh",
      "18_39": "18–39 bersh",
      "40_64": "40–64 bersh",
      "65_plus": "65 bersh thaj maj but",
    },
    pregnancyLabel: "Khamnimos",
    pregnancyCheckbox: "Sem khamni",
    conditionsLabel: "Nasvalimata vaj tratamenturya so si tut akana",
    conditions: {
      heart_bp: "Iljesko nasvalimos vaj uchi tensia",
      diabetes: "Diabeto",
      asthma_lung: "Astma vaj bukenge nasvalimata",
      kidney_liver: "Rinikenge vaj buko-fikatoske nasvalimata",
      immune_cancer: "Kovli imuniteta vaj onkologikano tratamento",
      blood_thinners: "Draba vash o rat (antikoagulanturya)",
    },
    savedNotice: "Arakhlo pe kadava aparati vash che dikhimata.",
    clearButton: "Khos",
    useInSymptomCheck: "Dikh che simptome akale profilesa",
    summaryRowLabel: "Sastipnasko konteksto",
    pregnantBadge: "Khamni",
    urgencyReasons: {
      pregnancy:
        "Soske san khamni, akala simptome trubun dikhle sigo katar o doktori vaj i mamiya.",
      age_65_plus:
        "Pala 65 bersh thaj maj but, le simptome mangen sigo doktorosko dikhimos. Ma azhuker te dikhes te nakhen korkore.",
      chronic_condition:
        "Sebepi che purane nasvalimata vaj tratamenturya, akala simptome trubun dikhle sigo katar o doktori.",
      multiple_areas:
        "Phenes simptome ande maj but kotora e truposke ande jekh vrama. Dikh e doktores maj sigo te dikhel len khetane.",
    },
  },
  ru: {
    compactTitle: "Состояние вашего здоровья (необязательно)",
    compactHint: "Возраст, беременность и хронические заболевания помогают точнее оценить срочность.",
    accountTitle: "Состояние вашего здоровья для проверки симптомов",
    accountLead:
      "Укажите возрастную группу, беременность или имеющиеся заболевания, чтобы проверка симптомов учитывала вашу ситуацию.",
    privacyNote: "Данные хранятся только на этом устройстве. Вы можете изменить или удалить их в любой момент.",
    ageLabel: "Возрастная группа",
    ageOptions: {
      under_18: "До 18 лет",
      "18_39": "18–39 лет",
      "40_64": "40–64 года",
      "65_plus": "65 лет и старше",
    },
    pregnancyLabel: "Беременность",
    pregnancyCheckbox: "Я беременна",
    conditionsLabel: "Имеющиеся заболевания или лечение",
    conditions: {
      heart_bp: "Болезни сердца или высокое давление",
      diabetes: "Диабет",
      asthma_lung: "Астма или болезни лёгких",
      kidney_liver: "Болезни почек или печени",
      immune_cancer: "Ослабленный иммунитет или лечение рака",
      blood_thinners: "Приём препаратов для разжижения крови",
    },
    savedNotice: "Сохранено на этом устройстве для проверки симптомов.",
    clearButton: "Очистить",
    useInSymptomCheck: "Проверить симптомы с этим профилем",
    summaryRowLabel: "Медицинский контекст",
    pregnantBadge: "Беременность",
    urgencyReasons: {
      pregnancy:
        "Во время беременности эти симптомы должен как можно скорее проверить врач или акушерка.",
      age_65_plus:
        "В возрасте 65 лет и старше симптомы требуют своевременного осмотра врача. Не ждите, пока они пройдут сами.",
      chronic_condition:
        "С учётом ваших хронических заболеваний или лечения эти симптомы должен как можно скорее проверить врач.",
      multiple_areas:
        "Вы отметили симптомы сразу в нескольких частях тела. Обратитесь к врачу раньше, чтобы оценить их вместе.",
    },
  },
};

export function formatHealthProfileSummary(
  profile: PersonalHealthProfile,
  lang: Lang
): string {
  const copy = HEALTH_PROFILE_COPY[lang] ?? HEALTH_PROFILE_COPY.ro;
  const parts: string[] = [];
  if (profile.ageBand) parts.push(copy.ageOptions[profile.ageBand]);
  if (profile.pregnant) parts.push(copy.pregnantBadge);
  for (const cond of profile.conditions) {
    parts.push(copy.conditions[cond]);
  }
  return parts.join(", ");
}
