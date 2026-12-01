"use client";

import { useState } from "react";
import Link from "next/link";
import { EmergencyDialerGate } from "@/components/emergency/EmergencyDialerGate";
import { MediatorRequestModal } from "@/components/health-assistant/MediatorRequestModal";
import { useReadAloud } from "@/components/health-check/readingTools";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ListenButton } from "@/components/ui/ListenButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { RequestHelpForm } from "@/components/get-help/RequestHelpForm";
import { ArrowLeftIcon, PhoneIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-context";
import { withLangPrefix } from "@/lib/i18n/routing";
import { isOnlineDoctorAvailable } from "@/lib/online-doctor";
import type { Lang } from "@/lib/i18n/translations";
import type { CountryCode } from "@/lib/countries";

const CALL_112: Record<Lang, string> = {
  ro: "Sună la 112",
  en: "Call 112",
  sq: "Telefono 112",
  it: "Chiama il 112",
  hr: "Nazovi 112",
  rom: "Akhar ko 112",
  ru: "Позвонить на 112",
};

const WAYFINDING_COPY: Record<
  Lang,
  {
    backHome: string;
    backMediators: string;
    quickModalLabel: string;
    otherWaysTitle: string;
    otherWaysBody: string;
    findHelp: string;
    medicOnline: string;
    mediators: string;
    healthCheck: string;
  }
> = {
  ro: {
    backHome: "Înapoi la prima pagină",
    backMediators: "Mediatori sanitari",
    quickModalLabel: "Apel rapid de la un mediator",
    otherWaysTitle: "Alte moduri de ajutor",
    otherWaysBody: "Dacă vrei să cauți o clinică sau să verifici simptomele acum, poți merge direct aici.",
    findHelp: "Farmacii și clinici",
    medicOnline: "Medic online",
    mediators: "Mediatori sanitari",
    healthCheck: "Verifică simptomele",
  },
  en: {
    backHome: "Back to home",
    backMediators: "Health mediators",
    quickModalLabel: "Quick mediator callback",
    otherWaysTitle: "Other ways to get help",
    otherWaysBody: "If you want to find a clinic nearby or check your symptoms right now, go straight here.",
    findHelp: "Pharmacies and clinics",
    medicOnline: "Doctor online",
    mediators: "Health mediators",
    healthCheck: "Check symptoms",
  },
  sq: {
    backHome: "Kthehu në krye",
    backMediators: "Mediatorë shëndetësorë",
    quickModalLabel: "Telefonatë e shpejtë nga mediatori",
    otherWaysTitle: "Mënyra të tjera ndihme",
    otherWaysBody: "Nëse do të gjesh një klinikë pranë ose të kontrollosh simptomat tani, shko direkt këtu.",
    findHelp: "Farmaci dhe klinika",
    medicOnline: "Mjek online",
    mediators: "Mediatorë shëndetësorë",
    healthCheck: "Kontrollo simptomat",
  },
  it: {
    backHome: "Torna all'inizio",
    backMediators: "Mediatori sanitari",
    quickModalLabel: "Richiamata rapida del mediatore",
    otherWaysTitle: "Altri modi per avere aiuto",
    otherWaysBody: "Se vuoi trovare un ambulatorio vicino o controllare i sintomi adesso, vai subito qui.",
    findHelp: "Farmacie e ambulatori",
    medicOnline: "Medico online",
    mediators: "Mediatori sanitari",
    healthCheck: "Controlla i sintomi",
  },
  hr: {
    backHome: "Natrag na početnu",
    backMediators: "Zdravstveni medijatori",
    quickModalLabel: "Brzi poziv medijatora",
    otherWaysTitle: "Drugi načini pomoći",
    otherWaysBody: "Ako želiš pronaći ambulantu u blizini ili odmah provjeriti simptome, otvori ove stranice.",
    findHelp: "Ljekarne i ambulante",
    medicOnline: "Liječnik online",
    mediators: "Zdravstveni medijatori",
    healthCheck: "Provjeri simptome",
  },
  rom: {
    backHome: "Palpale khere",
    backMediators: "Sastipnaske mediatorya",
    quickModalLabel: "Sigo akharipe katar mediatori",
    otherWaysTitle: "Aver droma vash zhutimos",
    otherWaysBody: "Te kames te arakhes klinika pashe vay te dikhes e simptome akana, zha direktno kathe.",
    findHelp: "Farmaciye thaj klinike",
    medicOnline: "Doktori online",
    mediators: "Sastipnaske mediatorya",
    healthCheck: "Dikh e simptome",
  },
  ru: {
    backHome: "На главную",
    backMediators: "Медицинские медиаторы",
    quickModalLabel: "Быстрый звонок медиатора",
    otherWaysTitle: "Другие способы помощи",
    otherWaysBody: "Если вы хотите найти клинику рядом или проверить симптомы сейчас, перейдите сюда.",
    findHelp: "Аптеки и клиники",
    medicOnline: "Врач онлайн",
    mediators: "Медицинские медиаторы",
    healthCheck: "Проверить симптомы",
  },
};

export function GetHelpPageContent({
  countries,
  initialCountry,
  mode,
}: {
  countries: CountryCode[];
  initialCountry: CountryCode | null;
  mode?: "mediator";
}) {
  const { t, lang } = useLanguage();
  const [dialerOpen, setDialerOpen] = useState(false);
  const voice = useReadAloud(lang);
  const page = t.getHelpPage;
  const isMediatorMode = mode === "mediator";
  const heroTitle = isMediatorMode ? page.mediatorHeroTitle : page.heroTitle;
  const heroLead = isMediatorMode ? page.mediatorHeroParagraph : page.heroParagraph;
  const wayfinding = WAYFINDING_COPY[lang];

  return (
    <main id="main-content" className="flex-1 pb-12 sm:pb-16">
      <Container>
        <nav aria-label={wayfinding.backHome} className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4">
          <Link
            href={withLangPrefix(isMediatorMode ? "/mediatori" : "/", lang)}
            className="press-row -ml-2 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-body font-medium text-muted-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <ArrowLeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isMediatorMode ? wayfinding.backMediators : wayfinding.backHome}</span>
          </Link>
          {isMediatorMode ? (
            <Link
              href={withLangPrefix("/", lang)}
              className="press-row inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2 text-body font-medium text-muted-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              <span>{wayfinding.backHome}</span>
            </Link>
          ) : null}
        </nav>

        <PageHeader
          title={heroTitle}
          lead={heroLead}
          below={
            <p className="mt-3 max-w-(--measure-lead) text-pretty text-body text-foreground">
              {page.whatHappensSummary}
            </p>
          }
          actions={
            isMediatorMode || voice.available ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {isMediatorMode ? (
                  <MediatorRequestModal
                    defaultScenario="get-help-mediator"
                    triggerLabel={wayfinding.quickModalLabel}
                    triggerVariant="action"
                  />
                ) : null}
                {voice.available ? (
                  <ListenButton
                    uiLang={lang}
                    autoRead
                    isPlaying={voice.speaking}
                    onToggle={() =>
                      voice.speaking
                        ? voice.stop()
                        : voice.speak([
                            heroTitle,
                            heroLead,
                            page.whatHappensSummary,
                            page.form.descriptionLabel,
                            page.form.descriptionHint,
                            page.form.phoneLabel,
                            page.form.privacyNote,
                          ])
                    }
                  />
                ) : null}
              </div>
            ) : undefined
          }
        />

        <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <div className="min-w-0">
            <RequestHelpForm countries={countries} initialCountry={initialCountry} mode={mode} />
          </div>

          {/* Shorter than the form, so it stays in view on desktop instead of leaving an empty column.
              In default mode on phones it comes before the form; in mediator mode the mediator form leads. */}
          <aside
            className={`min-w-0 space-y-4 lg:sticky lg:top-[calc(var(--chrome-h,0px)+1.5rem)] lg:self-start lg:pt-2 ${
              isMediatorMode ? "" : "max-lg:order-first"
            }`}
          >
            <div className="rounded-xl border border-primary/20 bg-primary-soft p-5">
              <h2 className="text-body font-semibold text-foreground">{page.sidebar.emergencyTitle}</h2>
              <p className="mt-1 text-body text-foreground/80">{page.sidebar.emergencyBody}</p>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setDialerOpen(true)}
                className="mt-3"
              >
                <PhoneIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">{CALL_112[lang]}</span>
              </Button>
            </div>

            <nav
              aria-label={wayfinding.otherWaysTitle}
              className="rounded-xl border border-border bg-card p-5"
            >
              <h2 className="text-body font-semibold text-foreground">{wayfinding.otherWaysTitle}</h2>
              <p className="mt-1 text-body text-muted-foreground">{wayfinding.otherWaysBody}</p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Button href={withLangPrefix("/find-help", lang)} variant="outline" size="md">
                  {wayfinding.findHelp}
                </Button>
                {isOnlineDoctorAvailable(lang) ? (
                  <Button href={withLangPrefix("/medic-online", lang)} variant="outline" size="md">
                    {wayfinding.medicOnline}
                  </Button>
                ) : null}
                {!isMediatorMode ? (
                  <Button href={withLangPrefix("/mediatori", lang)} variant="outline" size="md">
                    {wayfinding.mediators}
                  </Button>
                ) : null}
                <Button href={withLangPrefix("/health-check", lang)} variant="outline" size="md">
                  {wayfinding.healthCheck}
                </Button>
              </div>
            </nav>
          </aside>
        </div>
      </Container>

      <EmergencyDialerGate open={dialerOpen} onOpenChange={setDialerOpen} />
    </main>
  );
}
