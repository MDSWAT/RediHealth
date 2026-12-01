import type { ComponentType, SVGProps } from "react";
import type { Lang } from "@/lib/i18n/translations";
import {
  AiAssistantIcon,
  BellIcon,
  BookIcon,
  ClipboardCheckIcon,
  HandHelpingIcon,
  MessageDotsIcon,
  PinIcon,
  PrescriptionIcon,
  UsersIcon,
  VideoIcon,
} from "@/components/ui/icons";

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * The one glyph for each navigation destination, keyed by its unprefixed path.
 * The header, progressive-disclosure tools menu, and mobile drawer share this map.
 */
export const NAV_LINK_ICONS = {
  "/health-check": ClipboardCheckIcon,
  "/find-help": PinIcon,
  "/medic-online": VideoIcon,
  "/health-information": BookIcon,
  "/prescription-review": PrescriptionIcon,
  "/ai-assistant": AiAssistantIcon,
  "/mediatori": UsersIcon,
  "/health-assistant": HandHelpingIcon,
  "/get-help": MessageDotsIcon,
  "/stiri": BellIcon,
} as const satisfies Record<string, NavIcon>;

export type NavLinkHref = keyof typeof NAV_LINK_ICONS;

/**
 * Compact, single-line labels for the desktop bar across all 7 languages.
 * Keeping primary navigation concise prevents wrapping and crowding at 1024px-1440px and at 126% text scale.
 */
export const NAV_SHORT_LABELS: Record<Lang, Record<NavLinkHref, string>> = {
  ro: {
    "/health-check": "Simptome",
    "/find-help": "Farmacii",
    "/medic-online": "Medic online",
    "/health-information": "Învață",
    "/prescription-review": "Medicamente",
    "/ai-assistant": "Asistent IA",
    "/mediatori": "Mediatori",
    "/health-assistant": "Doctor și acte",
    "/get-help": "Cere ajutor",
    "/stiri": "Știri",
  },
  en: {
    "/health-check": "Symptoms",
    "/find-help": "Find care",
    "/medic-online": "Live doctor",
    "/health-information": "Learn",
    "/prescription-review": "Medicines",
    "/ai-assistant": "AI assistant",
    "/mediatori": "Mediators",
    "/health-assistant": "Doctor and documents",
    "/get-help": "Ask a person",
    "/stiri": "News",
  },
  sq: {
    "/health-check": "Simptomat",
    "/find-help": "Gjej kujdes",
    "/medic-online": "Mjek online",
    "/health-information": "Mëso",
    "/prescription-review": "Ilaçet",
    "/ai-assistant": "Asistenti IA",
    "/mediatori": "Mediatorë",
    "/health-assistant": "Mjeku dhe dokumentet",
    "/get-help": "Kërko ndihmë",
    "/stiri": "Lajme",
  },
  it: {
    "/health-check": "Sintomi",
    "/find-help": "Trova cure",
    "/medic-online": "Medico online",
    "/health-information": "Impara",
    "/prescription-review": "Farmaci",
    "/ai-assistant": "Assistente IA",
    "/mediatori": "Mediatori",
    "/health-assistant": "Medico e documenti",
    "/get-help": "Chiedi aiuto",
    "/stiri": "Notizie",
  },
  hr: {
    "/health-check": "Simptomi",
    "/find-help": "Pronađi skrb",
    "/medic-online": "Liječnik online",
    "/health-information": "Uči",
    "/prescription-review": "Lijekovi",
    "/ai-assistant": "AI asistent",
    "/mediatori": "Medijatori",
    "/health-assistant": "Liječnik i dokumenti",
    "/get-help": "Zatraži pomoć",
    "/stiri": "Vijesti",
  },
  rom: {
    "/health-check": "Simptome",
    "/find-help": "Arakh zhutimos",
    "/medic-online": "Doktoro online",
    "/health-information": "Sikljov",
    "/prescription-review": "Draba",
    "/ai-assistant": "AI azhutitori",
    "/mediatori": "Mediatorya",
    "/health-assistant": "Doktori thaj lila",
    "/get-help": "Mang zhutimos",
    "/stiri": "Nevimata",
  },
  ru: {
    "/health-check": "Симптомы",
    "/find-help": "Найти помощь",
    "/medic-online": "Врач онлайн",
    "/health-information": "Обучение",
    "/prescription-review": "Лекарства",
    "/ai-assistant": "ИИ-помощник",
    "/mediatori": "Медиаторы",
    "/health-assistant": "Врач и документы",
    "/get-help": "Попросить помощь",
    "/stiri": "Новости",
  },
};

/**
 * Wide-screen labels remain concise so the 4 primary links and "More tools" menu never crowd the utility capsule.
 */
export const NAV_FULL_NAME_ON_WIDE: readonly NavLinkHref[] = [
  "/health-check",
  "/find-help",
  "/medic-online",
];
