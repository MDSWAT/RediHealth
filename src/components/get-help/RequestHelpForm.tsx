"use client";
import { trackEvent } from "@/lib/analytics-events";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-context";
import type { Lang, Translations } from "@/lib/i18n/translations";
import { isValidEmail } from "@/lib/text";
import { COUNTRY_LABELS, type CountryCode } from "@/lib/countries";
import {
  PHONE_PLACEHOLDERS,
  getAreaFieldCopy,
  getAreasForCountry,
  isValidAreaForCountry,
} from "@/lib/country-areas";
import { REQUEST_LANG_HEADER, withLangPrefix } from "@/lib/i18n/routing";
import { captchaErrorMessage, useRecaptcha } from "@/components/security/RecaptchaProvider";
import { getOfflineUiCopy } from "@/lib/i18n/offline-copy";
import { isBrowserOffline } from "@/lib/pwa/use-online-status";

type Fields = {
  name: string;
  phone: string;
  email: string;
  description: string;
};

type Errors = Partial<Record<keyof Fields, string>>;

// field-focus: the edge firms up under the pointer and focus brings a soft sapphire halo; an
// invalid field keeps a primary edge (and a primary halo while it is being corrected).
const inputClass =
  "field-focus mt-1.5 block w-full min-h-12 rounded-lg border border-border-control bg-card px-3.5 text-body text-foreground " +
  "placeholder:text-muted-foreground aria-[invalid=true]:border-primary";

const selectClass =
  "field-focus min-h-12 w-full cursor-pointer appearance-none rounded-lg border border-border-control bg-card py-2.5 pl-3.5 pr-10 text-body text-foreground " +
  "aria-[invalid=true]:border-primary";

/** Field messages ease in under their field instead of snapping the form taller. */
const fieldErrorClass = "swap-in mt-1.5 text-body font-medium text-primary";

export const QUICK_HELP_TOPICS: Record<Lang, { id: string; label: string; text: string }[]> = {
  ro: [
    { id: "pain", label: "Durere sau febră", text: "Am durere sau febră și am nevoie de ajutor." },
    { id: "child", label: "Copil bolnav", text: "Copilul meu este bolnav și am nevoie de ajutor." },
    { id: "pills", label: "Rețetă sau pastile", text: "Am nevoie de o rețetă sau de pastilele mele." },
    { id: "noid", label: "Fără acte", text: "Nu am buletin sau asigurare și am nevoie de un medic." },
    { id: "family", label: "Medic de familie", text: "Caut un medic de familie și am nevoie de ajutor." },
  ],
  en: [
    { id: "pain", label: "Pain or fever", text: "I have pain or a fever and need help." },
    { id: "child", label: "Sick child", text: "My child is sick and I need help." },
    { id: "pills", label: "Prescription", text: "I need a prescription or my pills." },
    { id: "noid", label: "No ID or insurance", text: "I have no ID or insurance and need a doctor." },
    { id: "family", label: "Family doctor", text: "I need a family doctor and want help finding one." },
  ],
  sq: [
    { id: "pain", label: "Dhimbje ose ethe", text: "Kam dhimbje ose ethe dhe kam nevojë për ndihmë." },
    { id: "child", label: "Fëmijë i sëmurë", text: "Fëmija im është i sëmurë dhe kam nevojë për ndihmë." },
    { id: "pills", label: "Recetë ose ilaçe", text: "Kam nevojë për një recetë ose për ilaçet e mia." },
    { id: "noid", label: "Pa dokumente", text: "Nuk kam letërnjoftim ose sigurim dhe kam nevojë për mjek." },
    { id: "family", label: "Mjek familjeje", text: "Kërkoj një mjek familjeje dhe kam nevojë për ndihmë." },
  ],
  it: [
    { id: "pain", label: "Dolore o febbre", text: "Ho dolore o febbre e ho bisogno di aiuto." },
    { id: "child", label: "Bambino malato", text: "Mio figlio è malato e ho bisogno di aiuto." },
    { id: "pills", label: "Ricetta o medicine", text: "Ho bisogno di una ricetta o delle mie medicine." },
    { id: "noid", label: "Senza documenti", text: "Non ho documento o assicurazione e ho bisogno di un medico." },
    { id: "family", label: "Medico di famiglia", text: "Cerco un medico di famiglia e ho bisogno di aiuto." },
  ],
  hr: [
    { id: "pain", label: "Bol ili vrućica", text: "Imam bol ili vrućicu i trebam pomoć." },
    { id: "child", label: "Bolesno dijete", text: "Moje dijete je bolesno i trebam pomoć." },
    { id: "pills", label: "Recept ili tablete", text: "Trebam recept ili svoje tablete." },
    { id: "noid", label: "Bez dokumenata", text: "Nemam osobnu ili osiguranje i trebam liječnika." },
    { id: "family", label: "Obiteljski liječnik", text: "Trebam obiteljskog liječnika i pomoć da ga nađem." },
  ],
  rom: [
    { id: "pain", label: "Dukh vay tatipen", text: "Si ma dukh vay tatipen thaj trubul ma zhutimos." },
    { id: "child", label: "Nasvalo chhavoro", text: "Murro chhavoro si nasvalo thaj trubul ma zhutimos." },
    { id: "pills", label: "Receto vay draba", text: "Trubul ma receto vay murre draba." },
    { id: "noid", label: "Bi dokumentongo", text: "Nane ma buletino vay asigurimo thaj trubul ma doktori." },
    { id: "family", label: "Familiako doktori", text: "Rodav familiako doktori thaj trubul ma zhutimos." },
  ],
  ru: [
    { id: "pain", label: "Боль или жар", text: "У меня боль или температура, мне нужна помощь." },
    { id: "child", label: "Болен ребёнок", text: "Мой ребёнок болен, мне нужна помощь." },
    { id: "pills", label: "Рецепт или лекарства", text: "Мне нужен рецепт или мои таблетки." },
    { id: "noid", label: "Без документов", text: "У меня нет документа или страховки, нужен врач." },
    { id: "family", label: "Семейный врач", text: "Мне нужен семейный врач, помогите его найти." },
  ],
};

export const MEDIATOR_HELP_TOPICS: Record<Lang, { id: string; label: string; text: string }[]> = {
  ro: [
    { id: "family", label: "Medic de familie", text: "Am nevoie de ajutor să mă înscriu la un medic de familie." },
    { id: "papers", label: "Acte și asigurare", text: "Am nevoie de ajutor cu buletinul sau cu asigurarea medicală CNAS." },
    { id: "visit", label: "Programare la clinică", text: "Am nevoie de sprijin să fac o programare la medic sau la spital." },
    { id: "prescription", label: "Explicație rețetă", text: "Am nevoie de ajutor să înțeleg o rețetă sau un bilet medical." },
    { id: "other", label: "Alt sprijin", text: "Am nevoie să vorbesc cu un mediator sanitar despre situația mea." },
  ],
  en: [
    { id: "family", label: "Family doctor", text: "I need help registering with a family doctor." },
    { id: "papers", label: "Papers and insurance", text: "I need help with identity papers or public health insurance." },
    { id: "visit", label: "Clinic appointment", text: "I need help booking a visit at a clinic or hospital." },
    { id: "prescription", label: "Understand a prescription", text: "I need help understanding a prescription or medical letter." },
    { id: "other", label: "Other help", text: "I would like to speak with a health mediator about my situation." },
  ],
  sq: [
    { id: "family", label: "Mjek familjeje", text: "Kam nevojë për ndihmë të regjistrohem te një mjek familjeje." },
    { id: "papers", label: "Dokumente dhe sigurim", text: "Kam nevojë për ndihmë me letërnjoftimin ose sigurimin shëndetësor." },
    { id: "visit", label: "Takim në klinikë", text: "Kam nevojë për mbështetje të caktoj një vizitë te mjeku ose në spital." },
    { id: "prescription", label: "Shpjegim recete", text: "Kam nevojë për ndihmë të kuptoj një recetë ose letër mjekësore." },
    { id: "other", label: "Ndihmë tjetër", text: "Dua të flas me një mediator shëndetësor për situatën time." },
  ],
  it: [
    { id: "family", label: "Medico di famiglia", text: "Ho bisogno di aiuto per iscrivermi da un medico di famiglia." },
    { id: "papers", label: "Documenti e tessera", text: "Ho bisogno di aiuto con i documenti o la tessera sanitaria." },
    { id: "visit", label: "Appuntamento in clinica", text: "Ho bisogno di aiuto per prenotare una visita in ambulatorio o in ospedale." },
    { id: "prescription", label: "Capire una ricetta", text: "Ho bisogno di aiuto per capire una ricetta o un foglio medico." },
    { id: "other", label: "Altro aiuto", text: "Vorrei parlare con un mediatore sanitario della mia situazione." },
  ],
  hr: [
    { id: "family", label: "Obiteljski liječnik", text: "Trebam pomoć za upis kod obiteljskog liječnika." },
    { id: "papers", label: "Dokumenti i osiguranje", text: "Trebam pomoć oko osobnih dokumenata ili zdravstvenog osiguranja." },
    { id: "visit", label: "Naručivanje na pregled", text: "Trebam pomoć da dogovorim pregled u ambulanti ili bolnici." },
    { id: "prescription", label: "Objašnjenje recepta", text: "Trebam pomoć da razumijem recept ili liječnički nalaz." },
    { id: "other", label: "Druga pomoć", text: "Želim razgovarati sa zdravstvenim medijatorom o svojoj situaciji." },
  ],
  rom: [
    { id: "family", label: "Familiako doktori", text: "Trubul man zhutimos te lekhavav man ko familiako doktori." },
    { id: "papers", label: "Lila thaj siguranciya", text: "Trubul man zhutimos le buletinosa vaj sastipnaske siguranciyasa." },
    { id: "visit", label: "Vrama ki klinika", text: "Trubul man zhutimos te kerav vrama ko doktori vaj ki bolnitsa." },
    { id: "prescription", label: "Xatyaripe recetako", text: "Trubul man zhutimos te xatyarav ekh receta vaj doktoresko lil." },
    { id: "other", label: "Aver zhutimos", text: "Kamav te vakerav ekhe sastipnaske mediatoreya vash miri situacia." },
  ],
  ru: [
    { id: "family", label: "Семейный врач", text: "Мне нужна помощь с записью к семейному врачу." },
    { id: "papers", label: "Документы и страховка", text: "Мне нужна помощь с документами или медицинской страховкой." },
    { id: "visit", label: "Запись на приём", text: "Мне нужна помощь, чтобы записаться в поликлинику или больницу." },
    { id: "prescription", label: "Разобрать рецепт", text: "Мне нужна помощь, чтобы понять рецепт или медицинское направление." },
    { id: "other", label: "Другая помощь", text: "Я хочу поговорить с медицинским медиатором о своей ситуации." },
  ],
};

const MEDIATOR_SUCCESS_NOTE: Record<Lang, string> = {
  ro: "Un mediator sanitar va citi mesajul tău și te va suna înapoi, de obicei în 24 de ore.",
  en: "A health mediator will read your request and call you back, usually within 24 hours.",
  sq: "Një mediator shëndetësor do ta lexojë kërkesën dhe do të të telefonojë, zakonisht brenda 24 orëve.",
  it: "Un mediatore sanitario leggerà la tua richiesta e ti richiamerà, di solito entro 24 ore.",
  hr: "Zdravstveni medijator pročitat će tvoj zahtjev i nazvati te, obično u roku od 24 sata.",
  rom: "Ekh sastipnasko mediatori ka ginel cho mangipe thaj ka akharel tut, may butivar ande 24 ore.",
  ru: "Медицинский медиатор прочитает ваш запрос и перезвонит, обычно в течение 24 часов.",
};

const MEDIATOR_PAGE_LINK_LABEL: Record<Lang, string> = {
  ro: "Despre mediatorii sanitari",
  en: "About health mediators",
  sq: "Rreth mediatorëve shëndetësorë",
  it: "Sui mediatori sanitari",
  hr: "O zdravstvenim medijatorima",
  rom: "Vash e sastipnaske mediatorya",
  ru: "О медицинских медиаторах",
};

const DESCRIPTION_PREFIX: Record<Lang, string> = {
  ro: "Solicitare telefonică: ",
  en: "Callback request: ",
  sq: "Kërkesë me telefon: ",
  it: "Richiesta telefonica: ",
  hr: "Zahtjev za poziv: ",
  rom: "Mangipe telefonosa: ",
  ru: "Запрос звонка: ",
};

const QUICK_TOPICS_TITLE: Record<Lang, string> = {
  ro: "Atinge ce ți se potrivește",
  en: "Tap what fits",
  sq: "Prek atë që të përshtatet",
  it: "Tocca ciò che ti serve",
  hr: "Dodirni što ti odgovara",
  rom: "Alosar so mishtol tuke",
  ru: "Нажмите, что подходит",
};

const POST_SUBMIT_LINKS: Record<Lang, { findHelp: string; healthCheck: string }> = {
  ro: { findHelp: "Farmacii și clinici", healthCheck: "Verifică simptomele" },
  en: { findHelp: "Pharmacies and clinics", healthCheck: "Check symptoms" },
  sq: { findHelp: "Farmaci dhe klinika", healthCheck: "Kontrollo simptomat" },
  it: { findHelp: "Farmacie e ambulatori", healthCheck: "Controlla i sintomi" },
  hr: { findHelp: "Ljekarne i ambulante", healthCheck: "Provjeri simptome" },
  rom: { findHelp: "Farmaciye thaj klinike", healthCheck: "Dikh e simptome" },
  ru: { findHelp: "Аптеки и клиники", healthCheck: "Проверить симптомы" },
};

export function normalizeHelpPhone(raw: string): string {
  return raw.trim().replace(/[\s().-]+/g, "");
}

export function isValidHelpPhone(raw: string): boolean {
  const normalized = normalizeHelpPhone(raw);
  if (!normalized || normalized.length > 50) return false;
  const digits = normalized.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 && /^\+?\d+$/.test(normalized);
}

export function buildRequestDescription(raw: string, lang: Lang): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 10) return trimmed;
  return `${DESCRIPTION_PREFIX[lang]}${trimmed}`;
}

function validate(values: Fields, t: Translations["getHelpPage"]["form"]): Errors {
  const errors: Errors = {};

  if (!isValidHelpPhone(values.phone)) {
    errors.phone = t.errorPhone;
  }

  if (values.email.trim() && !isValidEmail(values.email.trim())) {
    errors.email = t.errorEmailInvalid;
  }

  if (values.description.trim().length < 3) {
    errors.description = t.errorDescription;
  }

  return errors;
}

const countryLabel = {
  ru: "Страна",
  en: "Country",
  ro: "Țara",
  sq: "Shteti",
  it: "Paese",
  hr: "Država",
  rom: "Them",
} as const;

export function RequestHelpForm({
  countries,
  initialCountry,
  mode,
}: {
  countries: CountryCode[];
  initialCountry: CountryCode | null;
  mode?: "mediator";
}) {
  const { t, lang } = useLanguage();
  const executeCaptcha = useRecaptcha();
  const form = t.getHelpPage.form;
  const isMediatorMode = mode === "mediator";
  const quickTopics = isMediatorMode ? MEDIATOR_HELP_TOPICS[lang] : QUICK_HELP_TOPICS[lang];

  const [country, setCountry] = useState<CountryCode | "">(initialCountry ?? "");
  const [county, setCounty] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [countyError, setCountyError] = useState(false);
  const [consentAttempted, setConsentAttempted] = useState(false);
  const [values, setValues] = useState<Fields>({
    name: "",
    phone: "",
    email: "",
    description: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  const areaCopy = country ? getAreaFieldCopy(country, lang) : null;
  const areaOptions = country ? getAreasForCountry(country) : [];
  const phonePlaceholder = country ? PHONE_PLACEHOLDERS[country] : form.phonePlaceholder;

  // After sending, move focus to the confirmation so it is announced and in view.
  useEffect(() => {
    if (submitted) successHeadingRef.current?.focus();
  }, [submitted]);

  function update<K extends keyof Fields>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSubmissionError("");
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values, form);
    setErrors(nextErrors);
    const missingCounty = Boolean(country) && !isValidAreaForCountry(country as CountryCode, county);
    setCountyError(missingCounty);
    setConsentAttempted(true);
    if (Object.keys(nextErrors).length !== 0 || missingCounty || !privacyConsent) {
      // Take the reader to the first field that needs attention, in exact DOM form order.
      const firstInvalid = nextErrors.description
        ? "description"
        : nextErrors.phone
          ? "phone"
          : missingCounty
            ? "county"
            : nextErrors.email
              ? "email"
              : "privacyConsent";
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    if (isBrowserOffline()) {
      setSubmissionError(getOfflineUiCopy(lang).formOfflineError);
      return;
    }

    setSubmissionError("");
    setIsSubmitting(true);
    try {
      const captchaToken = await executeCaptcha("help_request");
      const baseDescription = buildRequestDescription(values.description, lang);
      const description = isMediatorMode
        ? `Solicitare mediator sanitar (/get-help?mode=mediator): ${baseDescription}`
        : baseDescription;
      const response = await fetch("/api/medical-help-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json", [REQUEST_LANG_HEADER]: lang },
        body: JSON.stringify({
          ...values,
          phone: normalizeHelpPhone(values.phone),
          description,
          country,
          county,
          privacyConsent,
          captchaToken,
        }),
      });
      if (response.ok) {
        trackEvent("help_request_sent");
        setSubmitted(true);
      } else {
        // The API answers in English; the fields were already checked here, so show the
        // reader's own-language message rather than leaking server text.
        setSubmissionError(form.genericError);
      }
    } catch (error) {
      setSubmissionError(captchaErrorMessage(error, form.genericError));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="fhs-enter rounded-xl border border-border bg-card p-6 sm:p-10">
        <h2
          ref={successHeadingRef}
          tabIndex={-1}
          className="text-section font-semibold text-foreground focus:outline-none"
        >
          {form.successTitle}
        </h2>
        <p className="mt-3 text-body text-muted-foreground">
          {isMediatorMode ? MEDIATOR_SUCCESS_NOTE[lang] : form.successBody}
        </p>
        <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-body text-muted-foreground">
          {form.successNotice}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button href={withLangPrefix("/", lang)} variant="action">{form.backHome}</Button>
          <Button href={withLangPrefix("/find-help", lang)} variant="outline">
            {POST_SUBMIT_LINKS[lang].findHelp}
          </Button>
          <Button href={withLangPrefix("/health-check", lang)} variant="outline">
            {POST_SUBMIT_LINKS[lang].healthCheck}
          </Button>
          {isMediatorMode ? (
            <Button href={withLangPrefix("/mediatori", lang)} variant="outline">
              {MEDIATOR_PAGE_LINK_LABEL[lang]}
            </Button>
          ) : null}
          <Button
            variant="outline"
            onClick={() => {
              setValues({ name: "", phone: "", email: "", description: "" });
              setCounty("");
              setCountyError(false);
              setPrivacyConsent(false);
              setConsentAttempted(false);
              setSubmitted(false);
            }}
          >
            {form.submitAnother}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-10"
    >
      {submissionError ? (
        <p
          role="alert"
          className="fhs-fade mb-6 rounded-lg border border-primary/20 bg-primary-soft px-4 py-3 text-body text-foreground"
        >
          {submissionError}
        </p>
      ) : null}
      <div className="grid gap-6">
        <div>
          <label
            htmlFor="description"
            className="text-body font-semibold text-foreground"
          >
            {form.descriptionLabel}
          </label>
          <p className="mt-2 text-body font-semibold text-foreground">{QUICK_TOPICS_TITLE[lang]}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {quickTopics.map((topic) => {
              const active = values.description === topic.text;
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update("description", topic.text)}
                  className={`press-row inline-flex min-h-11 max-w-full items-center whitespace-nowrap rounded-lg border px-3 text-body font-semibold transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3.5 ${
                    active
                      ? "border-sapphire bg-sapphire-soft text-sapphire dark:border-sapphire-border dark:bg-sapphire/20 dark:text-paper"
                      : "border-border-control bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  <span>{topic.label}</span>
                </button>
              );
            })}
          </div>
          <textarea
            id="description"
            name="description"
            required
            rows={5}
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "description-error" : "description-hint"
            }
            className={`${inputClass} py-2.5`}
            placeholder={form.descriptionPlaceholder}
          />
          {errors.description ? (
            <p id="description-error" className={fieldErrorClass}>
              {errors.description}
            </p>
          ) : (
            <p id="description-hint" className="mt-1.5 text-body text-muted-foreground">
              {form.descriptionHint}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="text-body font-semibold text-foreground"
          >
            {form.phoneLabel}
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={values.phone}
            onChange={(event) => update("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={`${inputClass} h-12`}
            placeholder={phonePlaceholder}
          />
          {errors.phone ? (
            <p id="phone-error" className={fieldErrorClass}>
              {errors.phone}
            </p>
          ) : null}
        </div>

        {countries.length > 1 ? (
          <div>
            <label htmlFor="country" className="text-body font-semibold text-foreground">
              {countryLabel[lang]}
            </label>
            <div className="relative mt-1.5">
              <select
                id="country"
                name="country"
                value={country}
                onChange={(event) => {
                  setCountry(event.target.value as CountryCode);
                  setCounty("");
                  setCountyError(false);
                }}
                className={selectClass}
              >
                {countries.map((code) => (
                  <option key={code} value={code}>
                    {COUNTRY_LABELS[code][lang]}
                  </option>
                ))}
              </select>
              <ChevronDownIcon
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>
        ) : null}

        {country && areaCopy ? (
          <div>
            <label htmlFor="county" className="text-body font-semibold text-foreground">
              {areaCopy.label}
            </label>
            <div className="relative mt-1.5">
              <select
                id="county"
                name="county"
                required
                value={county}
                onChange={(event) => {
                  setCounty(event.target.value);
                  setCountyError(false);
                }}
                className={selectClass}
                aria-invalid={countyError}
                aria-describedby={countyError ? "county-error" : undefined}
              >
                <option value="">{areaCopy.placeholder}</option>
                {areaOptions.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
              <ChevronDownIcon
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
            {countyError ? (
              <p id="county-error" className={fieldErrorClass}>{areaCopy.error}</p>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-body font-semibold text-foreground">
              {form.fullNameLabel}{" "}
              <span className="font-normal text-muted-foreground">{form.fullNameOptional}</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              className={`${inputClass} h-12`}
              placeholder={form.fullNamePlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="text-body font-semibold text-foreground"
            >
              {form.emailLabel}{" "}
              <span className="font-normal text-muted-foreground">{form.fullNameOptional}</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => update("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={`${inputClass} h-12`}
              placeholder={form.emailPlaceholder}
            />
            {errors.email ? (
              <p id="email-error" className={fieldErrorClass}>
                {errors.email}
              </p>
            ) : null}
          </div>
        </div>

        <p className="border-t border-border pt-5 text-body text-muted-foreground">
          {form.privacyNote}
        </p>

        <div>
          <label className="-mx-2 flex min-h-11 items-start gap-2.5 rounded-lg border border-transparent px-2 py-1.5 text-body text-foreground transition-colors duration-[var(--dur-fast)] hover:bg-muted/40 focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none">
            <input
              type="checkbox"
              name="privacyConsent"
              required
              checked={privacyConsent}
              onChange={(event) => setPrivacyConsent(event.target.checked)}
              aria-invalid={consentAttempted && !privacyConsent}
              aria-describedby={consentAttempted && !privacyConsent ? "consent-error" : undefined}
              className="mt-0.5 h-5 w-5 flex-none rounded border-border accent-sapphire"
            />
            <span>
              {form.privacyConsent}{" "}
              {/* New tab: opening the policy in this tab would discard what the reader has typed. */}
              <a href={withLangPrefix("/privacy", lang)} target="_blank" rel="noopener noreferrer" className="font-semibold text-sapphire underline decoration-sapphire/40 underline-offset-4 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:text-sapphire-light hover:decoration-sapphire">
                {form.privacyPolicyLabel}
              </a>.
            </span>
          </label>
          {consentAttempted && !privacyConsent ? (
            <p id="consent-error" className={fieldErrorClass}>{form.privacyConsentRequired}</p>
          ) : null}
        </div>

        <div>
          <Button type="submit" size="lg" variant="action" disabled={isSubmitting} className="min-h-13">
            {isSubmitting ? form.submitting : form.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
