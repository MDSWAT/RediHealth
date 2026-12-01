"use client";

import { useEffect, useRef, useState } from "react";
import { useReadAloud } from "@/components/health-check/readingTools";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ListenButton } from "@/components/ui/ListenButton";
import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon, CheckCircleIcon, PhoneIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useCalmReducedMotion } from "@/lib/motion/tokens";
import { FamilyBookingSelector, type BookingFieldErrors, type BookingPartyData } from "./FamilyBookingSelector";
import { BookingSmsConfirmation, type BookingConfirmationData } from "./BookingSmsConfirmation";
import { useLanguage } from "@/lib/i18n/language-context";
import { translations, type Lang } from "@/lib/i18n/translations";

function useSafeLanguage() {
  try {
    return useLanguage();
  } catch {
    return { lang: "ro" as Lang, t: translations.ro, setLang: () => {} };
  }
}

export const calendarCopy = {
  ru: {
    morning: "Утром",
    afternoon: "Днем",
    evening: "Вечером",
    night: "Ночью",
    listen: "Слушать",
    stop: "Стоп",
    steps: ["День и время", "Ваш телефон", "Готово"],
    stepOf: (n: number) => `Шаг ${n} из 3`,
    chooseDay: "Выберите день",
    availableHours: (formatted: string) => `Время на выбор, ${formatted}`,
    slotDuration: "Звонок длится 20 минут",
    continueToContact: "Продолжить",
    continueWithTime: (time: string) => `Продолжить на ${time}`,
    contactTitle: "Куда мы отправляем подтверждение",
    bookingFor: (formatted: string, time: string) => `Звонок: ${formatted} в ${time}`,
    changeTime: "Изменить время",
    back: "Назад",
    confirmBooking: "Заказать звонок",
    confirming: "Бронирование…",
    errorSelectTime: "Выберите время.",
    errorName: "Напишите имя человека, который разговаривает с врачом.",
    errorPhone: "Напишите номер мобильного телефона, например 0721 000 000.",
    errorGeneric: "Бронирование не прошло. Попробуйте еще раз.",
    dayNames: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
    dayNamesLong: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
    monthNames: ["янв.", "февр.", "март", "апр.", "май", "июнь", "июль", "авг.", "сент.", "окт.", "нояб.", "дек."],
    monthNamesLong: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: Запись подтверждена: врач позвонит вам ${date} в ${time}. В это время откройте ссылку, чтобы присоединиться к звонку: ${link}`,
    summaryHeading: "Детали вашей записи",
    summaryDayLabel: "Выбранный день",
    summaryTimeLabel: "Выбранное время",
    summaryTimePending: "Сначала выберите время",
    howItWorksHeading: "Как проходит звонок",
    howItWorksItems: [
      ["Бесплатно и без приложения", "Вы получите ссылку по SMS и откроете звонок прямо в браузере."],
      ["Конфиденциально", "Вы разговариваете напрямую с лицензированным врачом."],
      ["Держите заметки рядом", "Подготовьте рецепт или упаковки лекарств, которые принимаете."],
    ],
  },

  ro: {
    morning: "Dimineața",
    afternoon: "După-amiaza",
    evening: "Seara",
    night: "Noaptea",
    listen: "Ascultă",
    stop: "Oprește",
    steps: ["Ziua și ora", "Telefonul tău", "Gata"],
    stepOf: (n: number) => `Pasul ${n} din 3`,
    chooseDay: "Alege ziua",
    availableHours: (formatted: string) => `Ore pe care le poți alege, ${formatted}`,
    slotDuration: "Un apel durează 20 de minute",
    continueToContact: "Continuă",
    continueWithTime: (time: string) => `Continuă cu ${time}`,
    contactTitle: "Unde îți trimitem confirmarea",
    bookingFor: (formatted: string, time: string) => `Programare: ${formatted}, ora ${time}`,
    changeTime: "Schimbă ora",
    back: "Înapoi",
    confirmBooking: "Programează apelul",
    confirming: "Se confirmă…",
    errorSelectTime: "Alege o oră.",
    errorName: "Scrie numele celui care vorbește cu medicul.",
    errorPhone: "Scrie un număr de mobil, de exemplu 0721 000 000.",
    errorGeneric: "Programarea nu s-a făcut. Încearcă din nou.",
    dayNames: ["Dum", "Lun", "Mar", "Mie", "Joi", "Vin", "Sâm"],
    dayNamesLong: ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"],
    monthNames: ["ian.", "feb.", "mar.", "apr.", "mai", "iun.", "iul.", "aug.", "sept.", "oct.", "nov.", "dec."],
    monthNamesLong: ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: Ai un apel programat cu medicul ${date}, ora ${time}. La ora asta, deschide linkul ca să intri în apel: ${link}`,
    summaryHeading: "Rezumatul programării",
    summaryDayLabel: "Ziua aleasă",
    summaryTimeLabel: "Ora aleasă",
    summaryTimePending: "Alege mai întâi o oră",
    howItWorksHeading: "Cum decurge apelul",
    howItWorksItems: [
      ["Gratuit și fără aplicație", "Primești un link prin SMS și intri direct din browser."],
      ["Confidențial", "Vorbești direct cu un medic cu drept de practică."],
      ["Pregătește pe scurt", "Ține aproape rețeta sau lista cu medicamentele pe care le iei."],
    ],
  },
  en: {
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    night: "Night",
    listen: "Listen",
    stop: "Stop",
    steps: ["Day and time", "Your phone", "Done"],
    stepOf: (n: number) => `Step ${n} of 3`,
    chooseDay: "Choose a day",
    availableHours: (formatted: string) => `Times you can choose, ${formatted}`,
    slotDuration: "A call lasts 20 minutes",
    continueToContact: "Continue",
    continueWithTime: (time: string) => `Continue with ${time}`,
    contactTitle: "Where we send the confirmation",
    bookingFor: (formatted: string, time: string) => `Call: ${formatted} at ${time}`,
    changeTime: "Change time",
    back: "Back",
    confirmBooking: "Book the call",
    confirming: "Booking…",
    errorSelectTime: "Choose a time.",
    errorName: "Write the name of the person who talks to the doctor.",
    errorPhone: "Write a mobile number, for example 0721 000 000.",
    errorGeneric: "The booking did not go through. Try again.",
    dayNames: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    dayNamesLong: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    monthNames: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    monthNamesLong: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: You have a call with a doctor on ${date} at ${time}. At that time, open this link to join the call: ${link}`,
    summaryHeading: "Your booking summary",
    summaryDayLabel: "Chosen day",
    summaryTimeLabel: "Chosen time",
    summaryTimePending: "Choose a time first",
    howItWorksHeading: "How the call works",
    howItWorksItems: [
      ["Free and without an app", "You get a link by SMS and join right from your browser."],
      ["Private consultation", "You speak directly with a licensed volunteer doctor."],
      ["Keep your notes nearby", "Have your prescription or current medicines within reach."],
    ],
  },
  sq: {
    morning: "Paradite",
    afternoon: "Pasdite",
    evening: "Mbrëmje",
    night: "Natën",
    listen: "Dëgjo",
    stop: "Ndalo",
    steps: ["Dita dhe ora", "Telefoni yt", "Gati"],
    stepOf: (n: number) => `Hapi ${n} nga 3`,
    chooseDay: "Zgjidh ditën",
    availableHours: (formatted: string) => `Orë që mund të zgjedhësh, ${formatted}`,
    slotDuration: "Një thirrje zgjat 20 minuta",
    continueToContact: "Vazhdo",
    continueWithTime: (time: string) => `Vazhdo me ${time}`,
    contactTitle: "Ku ta dërgojmë konfirmimin",
    bookingFor: (formatted: string, time: string) => `Thirrja: ${formatted}, ora ${time}`,
    changeTime: "Ndrysho orën",
    back: "Kthehu",
    confirmBooking: "Rezervo thirrjen",
    confirming: "Po caktohet…",
    errorSelectTime: "Zgjidh një orë.",
    errorName: "Shkruaj emrin e atij që flet me mjekun.",
    errorPhone: "Shkruaj një numër celulari, për shembull 0721 000 000.",
    errorGeneric: "Thirrja nuk u caktua. Provo përsëri.",
    dayNames: ["Die", "Hën", "Mar", "Mër", "Enj", "Pre", "Sht"],
    dayNamesLong: ["e diel", "e hënë", "e martë", "e mërkurë", "e enjte", "e premte", "e shtunë"],
    monthNames: ["jan", "shk", "mar", "pri", "maj", "qer", "korr", "gush", "sht", "tet", "nën", "dhj"],
    monthNamesLong: ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: Ke një thirrje me mjekun ${date}, ora ${time}. Në atë orë, hap këtë lidhje që të hysh në thirrje: ${link}`,
    summaryHeading: "Përmbledhja e rezervimit",
    summaryDayLabel: "Dita e zgjedhur",
    summaryTimeLabel: "Ora e zgjedhur",
    summaryTimePending: "Zgjidh një orë së pari",
    howItWorksHeading: "Si zhvillohet thirrja",
    howItWorksItems: [
      ["Falas dhe pa aplikacion", "Merr një lidhje me SMS dhe hyn drejtpërdrejt nga shfletuesi."],
      ["Konfidenciale", "Flet drejtpërdrejt me një mjek vullnetar me licencë."],
      ["Mbaj shënimet afër", "Mbaj pranë recetën ose kutitë e ilaçeve që përdor."],
    ],
  },
  it: {
    morning: "Mattina",
    afternoon: "Pomeriggio",
    evening: "Sera",
    night: "Notte",
    listen: "Ascolta",
    stop: "Ferma",
    steps: ["Giorno e ora", "Il tuo telefono", "Fatto"],
    stepOf: (n: number) => `Passo ${n} di 3`,
    chooseDay: "Scegli il giorno",
    availableHours: (formatted: string) => `Orari tra cui scegliere, ${formatted}`,
    slotDuration: "Una chiamata dura 20 minuti",
    continueToContact: "Continua",
    continueWithTime: (time: string) => `Continua con ${time}`,
    contactTitle: "Dove ti mandiamo la conferma",
    bookingFor: (formatted: string, time: string) => `Chiamata: ${formatted}, ore ${time}`,
    changeTime: "Cambia orario",
    back: "Indietro",
    confirmBooking: "Prenota la chiamata",
    confirming: "Prenotazione…",
    errorSelectTime: "Scegli un orario.",
    errorName: "Scrivi il nome di chi parla con il medico.",
    errorPhone: "Scrivi un numero di cellulare, per esempio 0721 000 000.",
    errorGeneric: "La prenotazione non è andata a buon fine. Riprova.",
    dayNames: ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"],
    dayNamesLong: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"],
    monthNames: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"],
    monthNamesLong: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: Hai una chiamata con il medico ${date}, ore ${time}. A quell'ora, apri questo link per entrare nella chiamata: ${link}`,
    summaryHeading: "Riepilogo della prenotazione",
    summaryDayLabel: "Giorno scelto",
    summaryTimeLabel: "Orario scelto",
    summaryTimePending: "Scegli prima un orario",
    howItWorksHeading: "Come funziona la chiamata",
    howItWorksItems: [
      ["Gratuita e senza app", "Ricevi un link via SMS ed entri subito dal browser."],
      ["Riservata", "Parli direttamente con un medico volontario abilitato."],
      ["Tieni tutto vicino", "Prepara la ricetta o le scatole delle medicine che prendi."],
    ],
  },
  hr: {
    morning: "Ujutro",
    afternoon: "Poslijepodne",
    evening: "Navečer",
    night: "Noću",
    listen: "Poslušaj",
    stop: "Zaustavi",
    steps: ["Dan i vrijeme", "Tvoj telefon", "Gotovo"],
    stepOf: (n: number) => `Korak ${n} od 3`,
    chooseDay: "Odaberi dan",
    availableHours: (formatted: string) => `Termini koje možeš odabrati, ${formatted}`,
    slotDuration: "Poziv traje 20 minuta",
    continueToContact: "Nastavi",
    continueWithTime: (time: string) => `Nastavi za ${time}`,
    contactTitle: "Kamo šaljemo potvrdu",
    bookingFor: (formatted: string, time: string) => `Poziv: ${formatted} u ${time}`,
    changeTime: "Promijeni vrijeme",
    back: "Natrag",
    confirmBooking: "Zakaži poziv",
    confirming: "Potvrđivanje…",
    errorSelectTime: "Odaberi vrijeme.",
    errorName: "Upiši ime osobe koja će razgovarati s liječnikom.",
    errorPhone: "Upiši broj mobitela, na primjer 091 000 0000.",
    errorGeneric: "Rezervacija nije uspjela. Pokušaj ponovno.",
    dayNames: ["Ned", "Pon", "Uto", "Sri", "Čet", "Pet", "Sub"],
    dayNamesLong: ["nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"],
    monthNames: ["sij", "velj", "ožu", "tra", "svi", "lip", "srp", "kol", "ruj", "lis", "stu", "pro"],
    monthNamesLong: ["siječnja", "veljače", "ožujka", "travnja", "svibnja", "lipnja", "srpnja", "kolovoza", "rujna", "listopada", "studenoga", "prosinca"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: Imaš zakazan poziv s liječnikom ${date} u ${time}. U to vrijeme otvori ovu poveznicu za ulazak u poziv: ${link}`,
    summaryHeading: "Sažetak rezervacije",
    summaryDayLabel: "Odabrani dan",
    summaryTimeLabel: "Odabrano vrijeme",
    summaryTimePending: "Prvo odaberi termin",
    howItWorksHeading: "Kako izgleda poziv",
    howItWorksItems: [
      ["Besplatno i bez aplikacije", "Dobivaš poveznicu SMS porukom i ulaziš izravno u pregledniku."],
      ["Povjerljivo", "Razgovaraš izravno s licenciranim liječnikom volonterom."],
      ["Pripremi bilješke", "Drži pri ruci recept ili kutije lijekova koje uzimaš."],
    ],
  },
  rom: {
    morning: "Javin",
    afternoon: "Palal mizmeri",
    evening: "Ratyate",
    night: "Rati",
    listen: "Ashun",
    stop: "Achav",
    steps: ["Dives thaj chaso", "Cho telefono", "Gata"],
    stepOf: (n: number) => `Phiripen ${n} katar 3`,
    chooseDay: "Alosar o dives",
    availableHours: (formatted: string) => `Chasurya kaj shaj alosares, ${formatted}`,
    slotDuration: "Ekh svato inkerel 20 minutya",
    continueToContact: "Zha may dur",
    continueWithTime: (time: string) => `Zha may dur ko ${time}`,
    contactTitle: "Kay bichhalas o chacharipe",
    bookingFor: (formatted: string, time: string) => `Svato: ${formatted}, ko ${time}`,
    changeTime: "Paruv o chaso",
    back: "Palpale",
    confirmBooking: "Chachar o svato",
    confirming: "Chacharel pes…",
    errorSelectTime: "Alosar ekh chaso.",
    errorName: "Lekhav o anav okolesko kay ka del svato e doktoresa.",
    errorPhone: "Lekhav mobilno gin, misal 0721 000 000.",
    errorGeneric: "O alosaripe na kerdili. Zumav palem.",
    dayNames: ["Kur", "Luy", "Mar", "Tet", "Zho", "Par", "Sav"],
    dayNamesLong: ["kurko", "luya", "marci", "tetradji", "zhoya", "parashkevi", "savato"],
    monthNames: ["yan", "fev", "mar", "apr", "may", "yun", "yul", "avg", "sep", "okt", "nov", "dek"],
    monthNamesLong: ["yanuaro", "fevruaro", "marto", "aprilo", "mayo", "yunio", "yulio", "avgusto", "septembro", "oktombro", "noyembro", "dekembro"],
    sms: (date: string, time: string, link: string) =>
      `RediHealth: Si tut svato e doktoresa pe ${date}, ko ${time}. Ko odova chaso, putar kadava linko te khuves and-o svato: ${link}`,
    summaryHeading: "Cho alosaripe pe xarno",
    summaryDayLabel: "Alosardo dives",
    summaryTimeLabel: "Alosardo chaso",
    summaryTimePending: "Alosar may anglal ekh chaso",
    howItWorksHeading: "Sar nakhel o svato",
    howItWorksItems: [
      ["Bi lovesko thaj bi aplikaciyako", "Les ekh linko katar SMS thaj khuves direktno and-o browser."],
      ["Chori thaj garado", "Des svato direktno ekhe doktoresa licencasa."],
      ["Inker pashe tire lila", "Inker pashe e recepta vay e kutiye e drabenge kay les."],
    ],
  },
};

type CalendarDay = { isoDate: string; dayNum: number; dayName: string; monthHeading: string; fullFormatted: string };

function formatMonthYear(date: Date, fallbackMonth: string): string {
  return `${fallbackMonth.charAt(0).toUpperCase() + fallbackMonth.slice(1)} ${date.getFullYear()}`;
}

/** The next seven days, starting tomorrow. */
function getNext7Days(lang: Lang): CalendarDay[] {
  const copy = calendarCopy[lang] ?? calendarCopy.ro;
  const days: CalendarDay[] = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const isoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    days.push({
      isoDate,
      dayNum: d.getDate(),
      dayName: copy.dayNames[d.getDay()],
      monthHeading: formatMonthYear(d, copy.monthNamesLong[d.getMonth()]),
      fullFormatted: `${copy.dayNamesLong[d.getDay()]}, ${d.getDate()} ${copy.monthNamesLong[d.getMonth()]}`,
    });
  }
  return days;
}

/** Splits slots into morning (before 12:00) and afternoon. */
export function groupTimeSlotsByPeriod(slots: string[]): { morning: string[]; afternoon: string[] } {
  return {
    morning: slots.filter((slot) => slot < "12:00"),
    afternoon: slots.filter((slot) => slot >= "12:00"),
  };
}

/** Splits 24/7 slots into morning (06:00–11:59), afternoon (12:00–17:59), evening (18:00–23:59), and night (00:00–05:59). */
export function groupTimeSlots24h(slots: string[]): {
  morning: string[];
  afternoon: string[];
  evening: string[];
  night: string[];
} {
  return {
    morning: slots.filter((slot) => slot >= "06:00" && slot < "12:00"),
    afternoon: slots.filter((slot) => slot >= "12:00" && slot < "18:00"),
    evening: slots.filter((slot) => slot >= "18:00" && slot <= "23:59"),
    night: slots.filter((slot) => slot >= "00:00" && slot < "06:00"),
  };
}

/** Forgiving phone input: drops spaces, dots, dashes and brackets. */
export function normalizeBookingPhone(raw: string): string {
  return raw.trim().replace(/[\s().-]+/g, "");
}

export const AVAILABLE_TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00",
  "00:00", "01:00", "02:00", "03:00", "04:00", "05:00",
];

// Day and time pickers are one surface of cells split by hairlines (no grid of bordered boxes);
// the chosen cell is filled with ink. The focus ring sits inside the cell so the surface does not clip it.
// Selection crossfades at --dur-base, and the chosen cell gains a short bar under its figure that
// draws out from the centre, so the choice is marked by shape as well as by the inverted colours.
const cellBase =
  "relative whitespace-nowrap text-center transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-calm)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring " +
  "after:pointer-events-none after:absolute after:inset-x-[30%] after:bottom-1 after:h-0.5 after:rounded-xs after:bg-current after:scale-x-0 after:transition-transform after:duration-[var(--dur-base)] after:ease-[var(--ease-out-calm)] aria-pressed:after:scale-x-100 motion-reduce:after:transition-none";
const cellOn = "bg-foreground text-background";
const cellOff = "press-row bg-card text-foreground hover:bg-muted";

/** Booking a voice call with a doctor: pick a day and time, give contact details, see the confirmation. */
export function AppointmentBookingCalendar() {
  const { lang } = useSafeLanguage();
  const copy = calendarCopy[lang] ?? calendarCopy.ro;
  const days = getNext7Days(lang);
  const reducedMotion = useCalmReducedMotion();

  // 1 = date and time, 2 = contact details, 3 = confirmed
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepDir, setStepDir] = useState<"forward" | "back" | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(days[0].isoDate);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [partyData, setPartyData] = useState<BookingPartyData>({
    bookingType: "self",
    patientName: "",
    patientPhone: "",
    sendWhatsApp: true,
  });
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const [confirmationData, setConfirmationData] = useState<BookingConfirmationData | null>(null);
  const voice = useReadAloud(lang);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const movedStep = useRef(false);

  const groupedSlots = groupTimeSlots24h(AVAILABLE_TIME_SLOTS);
  const selectedDayObj = days.find((d) => d.isoDate === selectedDate) || days[0];

  // After a step change, move focus to the new step's heading so keyboard and screen-reader users follow.
  useEffect(() => {
    if (!movedStep.current) return;
    stepHeadingRef.current?.focus();
  }, [step]);

  const goTo = (next: 1 | 2) => {
    movedStep.current = true;
    setError("");
    setFieldErrors({});
    setStepDir(next > step ? "forward" : "back");
    setStep(next);
  };

  const getFieldError = (field: keyof BookingFieldErrors, data: BookingPartyData): string | undefined => {
    if (field === "patientName") {
      return data.patientName.trim() ? undefined : copy.errorName;
    }
    const normalized = normalizeBookingPhone(data.patientPhone);
    const digits = normalized.replace(/\D/g, "");
    return normalized.length >= 8 && digits.length >= 8 ? undefined : copy.errorPhone;
  };

  const handlePartyChange = (updated: BookingPartyData) => {
    setPartyData(updated);
    if (error) setError("");
    setFieldErrors((prev) => {
      if (!prev.patientName && !prev.patientPhone) return prev;
      const next: BookingFieldErrors = {};
      if (prev.patientName) next.patientName = getFieldError("patientName", updated);
      if (prev.patientPhone) next.patientPhone = getFieldError("patientPhone", updated);
      return next;
    });
  };

  const handleFieldBlur = (field: keyof BookingFieldErrors, relatedTarget: EventTarget | null) => {
    if (relatedTarget instanceof Element && relatedTarget.closest("[data-step-back]")) return;
    const message = getFieldError(field, partyData);
    setFieldErrors((prev) => (prev[field] === message ? prev : { ...prev, [field]: message }));
  };

  const handleNextToContact = () => {
    if (!selectedTime) {
      setError(copy.errorSelectTime);
      return;
    }
    setError("");
    goTo(2);
  };

  const handleConfirmBooking = async () => {
    const nameError = getFieldError("patientName", partyData);
    const phone = normalizeBookingPhone(partyData.patientPhone);
    const phoneError = phone.length >= 8 && phone.replace(/\D/g, "").length >= 8 ? undefined : copy.errorPhone;

    if (nameError || phoneError) {
      setFieldErrors({ patientName: nameError, patientPhone: phoneError });
      const firstInvalidId = nameError ? "patientName" : "patientPhone";
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    setFieldErrors({});
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/telemed/booking/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedDate,
          selectedTime,
          lang,
          bookingType: partyData.bookingType,
          patientName: partyData.patientName,
          patientPhone: phone,
          proxyRelation: partyData.proxyRelation,
          patientAge: partyData.patientAge,
          reasonForVisit: partyData.reasonForVisit,
          sendWhatsApp: partyData.sendWhatsApp,
        }),
      });
      if (!response.ok) throw new Error("booking-failed");
      const data = (await response.json()) as Omit<BookingConfirmationData, "patientName" | "patientPhone">;

      // The server's messages are Romanian only; show the date and the SMS in the reader's language.
      setConfirmationData({
        ...data,
        formattedDate: selectedDayObj.fullFormatted,
        time: selectedTime,
        startsAt: `${selectedDate}T${selectedTime}`,
        smsMessage: copy.sms(selectedDayObj.fullFormatted, selectedTime, data.magicLink),
        patientName: partyData.patientName,
        patientPhone: phone,
      });
      movedStep.current = true;
      setStepDir("forward");
      setStep(3);
    } catch {
      setError(copy.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const listenButton = (parts: string[]) =>
    voice.available ? (
      <ListenButton
        uiLang={lang}
        autoRead
        autoReadKey={String(step)}
        isPlaying={voice.speaking}
        onToggle={() => (voice.speaking ? voice.stop() : voice.speak(parts))}
      />
    ) : null;

  // The error sits right above the button that caused it, so it is seen on a phone without scrolling up.
  const errorNote = error ? (
    <p role="alert" className="swap-in mt-6 rounded-lg border border-amber-care-border bg-amber-care-soft/40 px-3.5 py-3 text-body font-medium text-foreground dark:bg-amber-care/10">
      {error}
    </p>
  ) : null;

  const howItWorksIcons = [PhoneIcon, CheckCircleIcon, CalendarIcon] as const;

  return (
    <Container className="py-8 sm:py-10">
      {/* Where you are in the booking */}
      <ol className="mb-8 grid grid-cols-3 gap-3" aria-label={copy.stepOf(step)}>
        {copy.steps.map((label, i) => {
          const n = i + 1;
          const reached = step >= n;
          return (
            <li key={label} aria-current={step === n ? "step" : undefined}>
              {/* The bar fills from its start edge as the step is reached, rather than changing colour at once. */}
              <span aria-hidden="true" className="block h-1 overflow-hidden rounded-sm bg-border">
                <span
                  className={cn(
                    "block h-full w-full origin-left rounded-sm bg-foreground transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] motion-reduce:transition-none rtl:origin-right",
                    reached ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
              <span className={cn("mt-2 block text-meta leading-snug", reached ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.95fr)] lg:items-start lg:gap-8 xl:gap-10">
        <div className="min-w-0 overflow-x-clip">
          <div
            key={step}
            className={!reducedMotion && stepDir ? "hc-step" : undefined}
            data-dir={!reducedMotion && stepDir ? stepDir : undefined}
          >
            {step === 1 && (
              <div className="rounded-xl border border-border bg-card p-3.5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 ref={stepHeadingRef} tabIndex={-1} className="text-balance text-title font-semibold text-foreground focus:outline-none">
                    {copy.chooseDay}
                  </h2>
                  {listenButton([copy.chooseDay, copy.availableHours(selectedDayObj.fullFormatted), copy.slotDuration])}
                </div>

                <p className="mt-4 text-body font-medium text-muted-foreground">
                  {days[0].monthHeading === days[days.length - 1].monthHeading
                    ? days[0].monthHeading
                    : `${days[0].monthHeading} – ${days[days.length - 1].monthHeading}`}
                </p>

                <div className="mt-2 overflow-hidden rounded-lg border border-border-control">
                  <div
                    role="group"
                    aria-label={copy.chooseDay}
                    className="no-scrollbar flex snap-x snap-mandatory divide-x divide-border overflow-x-auto overscroll-x-contain sm:grid sm:grid-cols-7 sm:overflow-visible"
                  >
                    {days.map((d) => {
                      const isSelected = selectedDate === d.isoDate;
                      return (
                        <button
                          key={d.isoDate}
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={d.fullFormatted}
                          onClick={() => {
                            setSelectedDate(d.isoDate);
                            setSelectedTime("");
                          }}
                          className={cn(
                            cellBase,
                            "flex min-h-[68px] min-w-[3.5rem] flex-1 shrink-0 snap-start flex-col items-center justify-center px-2 py-2 sm:min-w-0 sm:px-0.5",
                            isSelected ? cellOn : cellOff,
                          )}
                        >
                          <span className={cn("text-meta", isSelected ? "text-background/80" : "text-muted-foreground")}>{d.dayName}</span>
                          <span className="text-title font-semibold tabular-nums leading-tight">{d.dayNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Keyed on the day: a new day's hours replace the last ones in place. */}
                <div key={selectedDate} className="swap-in mt-6 border-t border-border pt-5">
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-balance text-body font-semibold text-foreground">
                      {copy.availableHours(selectedDayObj.fullFormatted)}
                    </h3>
                    <span className="text-meta text-muted-foreground">{copy.slotDuration}</span>
                  </div>

                  {([
                    ["morning", copy.morning],
                    ["afternoon", copy.afternoon],
                    ["evening", copy.evening],
                    ["night", copy.night],
                  ] as const).map(([period, label]) => (
                    <div key={period} className="mt-4 first:mt-0">
                      <h4 className="mb-2 text-meta font-medium text-muted-foreground">{label}</h4>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {groupedSlots[period].map((slot) => {
                          const isSelected = selectedTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setSelectedTime(slot);
                                setError("");
                              }}
                              className={cn(
                                cellBase,
                                "min-h-12 rounded-lg border px-2 whitespace-nowrap text-body font-semibold tabular-nums",
                                isSelected ? `${cellOn} border-foreground` : `${cellOff} border-border-control`,
                              )}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {errorNote}

                <div className="btn-row mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                  <Button type="button" variant="action" size="lg" onClick={handleNextToContact} className="w-full sm:w-auto">
                    <span className="tabular-nums">{selectedTime ? copy.continueWithTime(selectedTime) : copy.continueToContact}</span>
                    <ArrowRightIcon aria-hidden="true" className="arrow-travel h-4 w-4 shrink-0" />
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="rounded-xl border border-border bg-card p-3.5 sm:p-7">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h2 ref={stepHeadingRef} tabIndex={-1} className="text-balance text-title font-semibold text-foreground focus:outline-none">
                      {copy.contactTitle}
                    </h2>
                    <p className="mt-0.5 text-body text-muted-foreground tabular-nums">{copy.bookingFor(selectedDayObj.fullFormatted, selectedTime)}</p>
                  </div>
                  <div className="btn-row flex flex-wrap items-center gap-3">
                    {listenButton([copy.contactTitle, copy.bookingFor(selectedDayObj.fullFormatted, selectedTime)])}
                    <button
                      type="button"
                      data-step-back="true"
                      onClick={() => goTo(1)}
                      className="group press-row min-h-11 max-w-full whitespace-nowrap rounded-sm text-body font-medium text-sapphire transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] motion-reduce:transition-none dark:text-sapphire-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="hover:text-sapphire-light">{copy.changeTime}</span>
                    </button>
                  </div>
                </div>

                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleConfirmBooking();
                  }}
                >
                  <FamilyBookingSelector
                    value={partyData}
                    onChange={handlePartyChange}
                    errors={fieldErrors}
                    onFieldBlur={handleFieldBlur}
                  />

                  {errorNote}

                  <div className="btn-row mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="md"
                      data-step-back="true"
                      onClick={() => goTo(1)}
                      className="-mx-2 px-2 text-muted-foreground hover:text-foreground"
                    >
                      <ArrowLeftIcon className="h-4 w-4 shrink-0" />
                      <span>{copy.back}</span>
                    </Button>

                    <Button
                      type="submit"
                      variant="action"
                      size="lg"
                      disabled={isSubmitting}
                    >
                      <span>{isSubmitting ? copy.confirming : copy.confirmBooking}</span>
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {step === 3 && confirmationData && (
              <BookingSmsConfirmation
                confirmation={confirmationData}
                onReset={() => {
                  movedStep.current = true;
                  setStepDir("back");
                  setError("");
                  setFieldErrors({});
                  setStep(1);
                  setSelectedTime("");
                  setConfirmationData(null);
                }}
              />
            )}
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-[calc(var(--chrome-h,0px)+1.5rem)]">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 shrink-0 text-sapphire" aria-hidden="true" />
              <h2 className="text-balance text-title text-foreground">{copy.summaryHeading}</h2>
            </div>

            <dl className="mt-4 divide-y divide-border text-body">
              <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
                <dt className="text-muted-foreground">{copy.summaryDayLabel}</dt>
                <dd key={selectedDate} className="swap-in text-right font-semibold text-foreground tabular-nums">{selectedDayObj.fullFormatted}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
                <dt className="text-muted-foreground">{copy.summaryTimeLabel}</dt>
                <dd
                  key={selectedTime || "pending"}
                  className={cn(
                    "swap-in text-right tabular-nums",
                    selectedTime ? "font-semibold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {selectedTime ? `${selectedTime} (${copy.slotDuration})` : copy.summaryTimePending}
                </dd>
              </div>
            </dl>
          </div>

          <section aria-labelledby="booking-how-heading">
            <h2 id="booking-how-heading" className="text-balance text-title text-foreground">
              {copy.howItWorksHeading}
            </h2>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
              {copy.howItWorksItems.map(([title, desc], i) => {
                const Icon = howItWorksIcons[i] ?? CheckCircleIcon;
                return (
                  <li key={title} className="flex items-start gap-3 p-4">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-sapphire" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-body font-semibold text-foreground">{title}</p>
                      <p className="mt-0.5 text-body text-muted-foreground">{desc}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </Container>
  );
}
