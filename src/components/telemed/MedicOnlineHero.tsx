"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { AI_CHAT_CHROME_COPY } from "@/components/health-assistant/ai-chat-copy";
import { HealthArticleBackLink } from "@/components/health-information/HealthArticleShell";
import { ListenButton } from "@/components/ui/ListenButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { useReadAloud } from "@/components/health-check/readingTools";
import { PinIcon, VolumeIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/Container";
import { DUTY_HOURS, useOnCallStatus } from "./OnCallStatusBanner";
import { OnlineDoctorUnavailable } from "./OnlineDoctorUnavailable";
import { findHelpHref, findHelpLinks } from "@/lib/i18n/find-help-links";
import { playSoundCheck } from "./sound-check";
import { useLanguage } from "@/lib/i18n/language-context";
import { getOfflineUiCopy } from "@/lib/i18n/offline-copy";
import { withLangPrefix } from "@/lib/i18n/routing";
import { translations, type Lang } from "@/lib/i18n/translations";
import { isOnlineDoctorAvailable } from "@/lib/online-doctor";
import { useOnlineStatus } from "@/lib/pwa/use-online-status";

function useSafeLanguage() {
  try {
    return useLanguage();
  } catch {
    return { lang: "ro" as Lang, t: translations.ro, setLang: () => {} };
  }
}

type HeroFeatureCopy = {
  soundTest: string;
  soundOk: string;
  onDuty: string;
  onDutySubtitle: string;
  offDutyTitle: string;
  offDuty: string;
  offDutyAction: string;
};

export const heroCopy: Record<Lang, HeroFeatureCopy> = {
  ru: {
    soundTest: "Проверить звук",
    soundOk: "Звук работает",
    onDuty: `Доступно сейчас, ${DUTY_HOURS}`,
    onDutySubtitle: "Войдите в зал ожидания и подключитесь к следующему свободному дежурному врачу.",
    offDutyTitle: "Дежурный врач доступен круглосуточно",
    offDuty: "Зал ожидания открыт 24/7, каждый день.",
    offDutyAction: "Что подготовить",
  },

  ro: {
    soundTest: "Testează sunetul",
    soundOk: "Sunetul funcționează",
    onDuty: `Disponibil acum, ${DUTY_HOURS}`,
    onDutySubtitle: "Intră în sala de așteptare și vorbește cu primul medic de gardă disponibil.",
    offDutyTitle: "Medicul de gardă este disponibil 24/7",
    offDuty: "Sala de așteptare este deschisă non-stop, în fiecare zi.",
    offDutyAction: "Vezi ce să pregătești",
  },
  en: {
    soundTest: "Test your sound",
    soundOk: "Sound works",
    onDuty: `Available now, ${DUTY_HOURS}`,
    onDutySubtitle: "Join the waiting room to speak with the next available on-call doctor.",
    offDutyTitle: "The on-call doctor is available 24/7",
    offDuty: "The waiting room is open 24/7, every day.",
    offDutyAction: "See what to get ready",
  },
  sq: {
    soundTest: "Provo zërin",
    soundOk: "Zëri punon",
    onDuty: `Në dispozicion tani, ${DUTY_HOURS}`,
    onDutySubtitle: "Hyr në dhomën e pritjes për të folur me mjekun kujdestar të parë të lirë.",
    offDutyTitle: "Mjeku kujdestar është në dispozicion 24/7",
    offDuty: "Dhoma e pritjes është e hapur 24/7, çdo ditë.",
    offDutyAction: "Çfarë të përgatitësh",
  },
  it: {
    soundTest: "Prova l'audio",
    soundOk: "L'audio funziona",
    onDuty: `Disponibile ora, ${DUTY_HOURS}`,
    onDutySubtitle: "Entra in sala d'attesa per parlare con il primo medico di guardia disponibile.",
    offDutyTitle: "Il medico di guardia è disponibile 24/7",
    offDuty: "La sala d'attesa è aperta 24/7, tutti i giorni.",
    offDutyAction: "Vedi cosa preparare",
  },
  hr: {
    soundTest: "Isprobaj zvuk",
    soundOk: "Zvuk radi",
    onDuty: `Dostupno sada, ${DUTY_HOURS}`,
    onDutySubtitle: "Uđi u čekaonicu i razgovaraj s prvim slobodnim dežurnim liječnikom.",
    offDutyTitle: "Dežurni liječnik je dostupan 24/7",
    offDuty: "Čekaonica je otvorena 24/7, svaki dan.",
    offDutyAction: "Pogledaj što pripremiti",
  },
  rom: {
    soundTest: "Zumav o avazi",
    soundOk: "O avazi kerel buchi",
    onDuty: `Kathe akana, ${DUTY_HOURS}`,
    onDutySubtitle: "Khuves and-i azhukeripnaski soba te vorbis e pervo slobodno doktoresa pe buchi.",
    offDutyTitle: "O doktori pe buchi si kathe 24/7",
    offDuty: "E azhukeripnaski soba si putardi 24/7, sako dives.",
    offDutyAction: "Dikh so te getosares",
  },
};

/**
 * Doctor online: the two ways to talk to a doctor on one surface, then the pharmacy as a
 * single quiet line below the card.
 */
export function MedicOnlineHero() {
  const { lang, t } = useSafeLanguage();
  const isOnline = useOnlineStatus();
  const offlineCopy = getOfflineUiCopy(lang);
  const mp = t.medicOnlinePage;
  const c = heroCopy[lang] ?? heroCopy.ro;
  const backLabel = (AI_CHAT_CHROME_COPY[lang] ?? AI_CHAT_CHROME_COPY.ro).quickNav.backHome;
  const findHelp = findHelpLinks(lang);
  const [soundChecked, setSoundChecked] = useState(false);
  const voice = useReadAloud(lang);
  // Outside duty hours the booking is the useful action, so it takes the primary style.
  const { isOnDuty } = useOnCallStatus();

  // Where the service is not offered, say so plainly instead of the two ways to call.
  if (!isOnlineDoctorAvailable(lang)) return <OnlineDoctorUnavailable lang={lang} />;

  return (
    <section className="border-b border-border bg-background pb-10 sm:pb-14">
      <Container>
        <PageHeader
          above={
            <HealthArticleBackLink
              href={withLangPrefix("/", lang)}
              label={backLabel}
              className="mb-0"
            />
          }
          title={mp.heroTitle}
          lead={mp.heroSubtitle}
          actions={
            voice.available ? (
              <ListenButton
                uiLang={lang}
                autoRead
                isPlaying={voice.speaking}
                onToggle={() => {
                  if (voice.speaking) {
                    voice.stop();
                  } else {
                    voice.speak([mp.heroTitle, mp.heroSubtitle]);
                  }
                }}
              />
            ) : undefined
          }
        />

        {/* The two ways in share one surface, split by a hairline: no row of look-alike cards. */}
        {/* The page's one lit surface: a soft pointer light and top-edge highlight on fine pointers. */}
        {!isOnline && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-xl border border-border bg-card p-4 text-body text-foreground shadow-2xs dark:border-ink-800 dark:bg-ink-900"
          >
            <p className="leading-relaxed">{offlineCopy.doctorOfflineNotice}</p>
          </div>
        )}

        <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-card shadow-(--shadow-card-rest)">
          <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="flex flex-col p-6">
              <h2 className="text-balance text-section font-semibold text-foreground tabular-nums">
                {isOnDuty ? mp.cardOnCallTitle : c.offDutyTitle}
              </h2>
              <p className="mt-2 text-body text-muted-foreground tabular-nums">
                {isOnDuty ? c.onDutySubtitle : c.offDuty}
              </p>
              {isOnDuty && (
                <p role="status" className="mt-2 text-meta font-semibold text-foreground tabular-nums">
                  {c.onDuty}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6">
                <div className="flex w-full flex-nowrap items-center sm:w-auto">
                  <Button
                    href={withLangPrefix("/medic-online/asteptare", lang)}
                    variant={isOnDuty ? "action" : "outline"}
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    {isOnDuty ? mp.cardOnCallAction : c.offDutyAction}
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSoundCheck();
                    setSoundChecked(true);
                  }}
                  className="press-row inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm text-body font-medium text-sapphire underline decoration-sapphire/40 underline-offset-4 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:text-sapphire-light motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-sapphire-border dark:decoration-sapphire-border/40"
                >
                  <VolumeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span aria-live="polite">{soundChecked ? c.soundOk : c.soundTest}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col p-6">
              <h2 className="text-balance text-section font-semibold text-foreground">
                {mp.cardBookingTitle}
              </h2>
              <p className="mt-2 text-body text-muted-foreground">{mp.cardBookingSubtitle}</p>
              <div className="mt-auto pt-6">
                <Button
                  href={withLangPrefix("/medic-online/programare", lang)}
                  variant={isOnDuty ? "outline" : "action"}
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  {mp.cardBookingAction}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Many questions do not need a doctor: the pharmacy, as a single quiet line below the card. */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-body text-muted-foreground">{findHelp.noDoctorNeeded}</span>
          <Link
            href={withLangPrefix(findHelpHref("pharmacy"), lang)}
            className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-sm text-body font-medium text-sapphire underline decoration-sapphire/40 underline-offset-4 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] hover:text-sapphire-light motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-sapphire-border dark:decoration-sapphire-border/40"
          >
            <PinIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{findHelp.nearestPharmacy}</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
