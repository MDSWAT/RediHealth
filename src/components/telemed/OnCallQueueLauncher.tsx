"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReadAloud } from "@/components/health-check/readingTools";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ListenButton } from "@/components/ui/ListenButton";
import { ArrowLeftIcon, CalendarIcon, PhoneIcon, VolumeIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { playSoundCheck } from "./sound-check";
import { useOnCallStatus } from "./OnCallStatusBanner";
import { useLanguage } from "@/lib/i18n/language-context";
import { withLangPrefix } from "@/lib/i18n/routing";
import { translations, type Lang } from "@/lib/i18n/translations";

function useSafeLanguage() {
  try {
    return useLanguage();
  } catch {
    return { lang: "ro" as Lang, t: translations.ro, setLang: () => {} };
  }
}

export const queueCopy = {
  ru: {
    listen: "Слушать",
    stop: "Стоп",
    back: "Назад",
    doctorWillTakeYou: "Дежурный врач скоро примет вас",
    stayOnPage: "Держите эту страницу открытой. Когда врач будет готов, вы услышите короткий звук.",
    doctorReady: "Доктор ждет вас",
    pressButtonBelow: "Нажмите кнопку ниже, чтобы начать вызов.",
    positionText: (pos: number) =>
      pos > 1
        ? "Вы в зале ожидания"
        : pos === 1
          ? "Подключаем свободного врача"
          : "Ваша очередь",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "Свободный дежурный врач подключится к вам, как только освободится."
        : "Оставайтесь на странице, врач скоро ответит.",
    enterNow: "Обратитесь к врачу",
    connectCall: "Войти в звонок",
    soundSuccess: "Звук работает",
    checkVolume: "Увеличьте громкость",
    testSoundButton: "Тестовый звук",
    closedTitle: "Ни один врач сейчас не на связи",
    closedBody: "Дежурный врач доступен круглосуточно (24/7). Если линия занята, вы также можете записаться на удобное время.",
    book: "Забронировать звонок",
    prepHeading: "Что приготовить, пока ждешь",
    steps: [
      ["Держите коробки с рецептами или лекарствами рядом", "Врач может попросить вас прочитать название и дозу."],
      ["Проверьте свой микрофон", "Сядьте где-нибудь тихо. Если у вас есть наушники, наденьте их."],
      ["Подумайте, что сказать врачу", "Когда у вас появились симптомы и какие лекарства вы принимали."],
    ],
  },

  ro: {
    listen: "Ascultă",
    stop: "Oprește",
    back: "Înapoi",
    doctorWillTakeYou: "Medicul de gardă vine în curând",
    stayOnPage: "Nu închide pagina. Auzi un sunet scurt când medicul e gata.",
    doctorReady: "Medicul te așteaptă",
    pressButtonBelow: "Apasă butonul de mai jos ca să începi apelul.",
    positionText: (pos: number) =>
      pos > 1
        ? "Ești în sala de așteptare"
        : pos === 1
          ? "Se face legătura cu un medic disponibil"
          : "Urmezi acum",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "Primul medic de gardă disponibil se va conecta cu tine."
        : "Rămâi pe pagină, medicul răspunde în curând.",
    enterNow: "Intră la medic",
    connectCall: "Intră în apel",
    soundSuccess: "Sunetul merge",
    checkVolume: "Dă volumul mai tare",
    testSoundButton: "Testează sunetul",
    closedTitle: "Acum nu e niciun medic de gardă",
    closedBody: "Medicul de gardă este disponibil non-stop, 24/7. Dacă linia este ocupată, îți poți programa un apel cu medicul.",
    book: "Programează un apel",
    prepHeading: "Ce pregătești cât aștepți",
    steps: [
      ["Ține la îndemână rețeta sau cutiile de medicamente", "Medicul te poate ruga să-i citești numele și doza."],
      ["Verifică microfonul", "Stai într-un loc liniștit. Dacă ai căști, pune-le."],
      ["Gândește-te ce îi spui medicului", "De când ai simptomele și ce medicamente ai luat deja."],
    ],
  },
  en: {
    listen: "Listen",
    stop: "Stop",
    back: "Back",
    doctorWillTakeYou: "The on-call doctor will see you soon",
    stayOnPage: "Keep this page open. You will hear a short sound when the doctor is ready.",
    doctorReady: "The doctor is waiting for you",
    pressButtonBelow: "Press the button below to start the call.",
    positionText: (pos: number) =>
      pos > 1
        ? "You are in the waiting room"
        : pos === 1
          ? "Connecting with an available doctor"
          : "You are next",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "The next available on-call doctor will join you when free."
        : "Stay on this page, a doctor will connect shortly.",
    enterNow: "See the doctor",
    connectCall: "Join the call",
    soundSuccess: "Sound works",
    checkVolume: "Turn your volume up",
    testSoundButton: "Test sound",
    closedTitle: "No doctor is on call right now",
    closedBody: "The on-call doctor is available 24/7, every day. If the line is busy, you can also book a call at a time that suits you.",
    book: "Book a call",
    prepHeading: "What to get ready while you wait",
    steps: [
      ["Keep your prescription or medicine boxes close", "The doctor may ask you to read out the name and dose."],
      ["Check your microphone", "Sit somewhere quiet. If you have headphones, put them on."],
      ["Think about what to tell the doctor", "When your symptoms started and which medicines you have taken."],
    ],
  },
  sq: {
    listen: "Dëgjo",
    stop: "Ndalo",
    back: "Kthehu",
    doctorWillTakeYou: "Mjeku kujdestar vjen së shpejti",
    stayOnPage: "Mos e mbyll faqen. Do të dëgjosh një zë të shkurtër kur mjeku të jetë gati.",
    doctorReady: "Mjeku të pret",
    pressButtonBelow: "Shtyp butonin më poshtë që të fillosh thirrjen.",
    positionText: (pos: number) =>
      pos > 1
        ? "Je në dhomën e pritjes"
        : pos === 1
          ? "Po lidhemi me një mjek të lirë"
          : "Tani e ke radhën",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "Mjeku kujdestar i parë i lirë do të lidhet me ty."
        : "Qëndro në këtë faqe, mjeku do të lidhet së shpejti.",
    enterNow: "Hyr te mjeku",
    connectCall: "Hyr në thirrje",
    soundSuccess: "Zëri punon",
    checkVolume: "Ngrije zërin e telefonit",
    testSoundButton: "Provo zërin",
    closedTitle: "Tani nuk ka mjek kujdestar",
    closedBody: "Mjeku kujdestar është në dispozicion 24/7, çdo ditë. Nëse linja është e zënë, mund të caktosh një thirrje me mjekun.",
    book: "Cakto një thirrje",
    prepHeading: "Çfarë të përgatitësh ndërsa pret",
    steps: [
      ["Mbaj pranë recetën ose kutitë e ilaçeve", "Mjeku mund të të kërkojë të lexosh emrin dhe dozën."],
      ["Kontrollo mikrofonin", "Rri në një vend të qetë. Nëse ke kufje, vendosi."],
      ["Mendo çfarë do t'i thuash mjekut", "Kur filluan shqetësimet dhe çfarë ilaçesh ke marrë."],
    ],
  },
  it: {
    listen: "Ascolta",
    stop: "Ferma",
    back: "Indietro",
    doctorWillTakeYou: "Il medico di guardia arriva a breve",
    stayOnPage: "Non chiudere la pagina. Sentirai un breve suono quando il medico è pronto.",
    doctorReady: "Il medico ti aspetta",
    pressButtonBelow: "Premi il pulsante qui sotto per iniziare la chiamata.",
    positionText: (pos: number) =>
      pos > 1
        ? "Sei in sala d'attesa"
        : pos === 1
          ? "Collegamento con un medico disponibile"
          : "Ora tocca a te",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "Il primo medico di guardia disponibile si collegherà con te."
        : "Resta su questa pagina, un medico risponderà a breve.",
    enterNow: "Entra dal medico",
    connectCall: "Entra nella chiamata",
    soundSuccess: "L'audio funziona",
    checkVolume: "Alza il volume",
    testSoundButton: "Prova l'audio",
    closedTitle: "Ora non c'è nessun medico di guardia",
    closedBody: "Il medico di guardia è disponibile 24/7, tutti i giorni. Se la linea è occupata, puoi anche prenotare una chiamata.",
    book: "Prenota una chiamata",
    prepHeading: "Cosa preparare mentre aspetti",
    steps: [
      ["Tieni vicino la ricetta o le scatole dei farmaci", "Il medico può chiederti di leggere il nome e la dose."],
      ["Controlla il microfono", "Mettiti in un posto tranquillo. Se hai le cuffie, mettile."],
      ["Pensa a cosa dire al medico", "Da quando hai i sintomi e quali medicine hai già preso."],
    ],
  },
  hr: {
    listen: "Poslušaj",
    stop: "Zaustavi",
    back: "Natrag",
    doctorWillTakeYou: "Dežurni liječnik uskoro će te primiti",
    stayOnPage: "Ne zatvaraj ovu stranicu. Čut ćeš kratak zvuk kada liječnik bude spreman.",
    doctorReady: "Liječnik te čeka",
    pressButtonBelow: "Pritisni gumb niže kako bi započeo poziv.",
    positionText: (pos: number) =>
      pos > 1
        ? "Nalaziš se u čekaonici"
        : pos === 1
          ? "Povezivanje sa slobodnim liječnikom"
          : "Sada si na redu",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "Prvi slobodni dežurni liječnik javit će ti se čim bude dostupan."
        : "Ostani na stranici, liječnik će se uskoro spojiti.",
    enterNow: "Javi se liječniku",
    connectCall: "Pridruži se pozivu",
    soundSuccess: "Zvuk radi",
    checkVolume: "Pojačaj glasnoću uređaja",
    testSoundButton: "Isprobaj zvuk",
    closedTitle: "Trenutačno nema dežurnog liječnika",
    closedBody: "Dežurni liječnik je dostupan 24/7, svaki dan. Ako je linija zauzeta, možeš rezervirati poziv u vrijeme koje ti odgovara.",
    book: "Rezerviraj poziv",
    prepHeading: "Što pripremiti dok čekaš",
    steps: [
      ["Pripremi recept ili kutije lijekova", "Liječnik te može zamoliti da pročitaš naziv i dozu."],
      ["Provjeri mikrofon", "Smjesti se na mirno mjesto. Ako imaš slušalice, stavi ih."],
      ["Razmisli što želiš reći liječniku", "Kada su simptomi počeli i koje si lijekove već uzeo."],
    ],
  },
  rom: {
    listen: "Ashun",
    stop: "Achav",
    back: "Palpale",
    doctorWillTakeYou: "O doktori kay si pe buchi ka lel tut sigo",
    stayOnPage: "Ma phand kadi rig. Ka shunes xarno avazi kana o doktori si gata.",
    doctorReady: "O doktori azhukerel tut",
    pressButtonBelow: "Azba o butono tele te naches and-o svato.",
    positionText: (pos: number) =>
      pos > 1
        ? "San and-i azhukeripnaski soba"
        : pos === 1
          ? "Phandas tut jekhe slobodno doktoresa"
          : "Akana avel cho rendo",
    estimatedTime: (pos: number) =>
      pos > 1
        ? "O pervo slobodno doktori pe buchi ka avel tusa."
        : "Ach pe kadi rig, o doktori sigo ka phandel pes.",
    enterNow: "Khuves ko doktori",
    connectCall: "Khuves and-o svato",
    soundSuccess: "O avazi kerel buchi",
    checkVolume: "Vazde o avazi may zurales",
    testSoundButton: "Zumav o avazi",
    closedTitle: "Akana nane doktori pe buchi",
    closedBody: "O doktori si kathe 24/7, sako dives. Te si pherdi i linija, shay te alosares vrama vash svato e doktoresa.",
    book: "Alosar vrama vash svato",
    prepHeading: "So te getosares zhi kay azhukeres",
    steps: [
      ["Inker pashe e recepta vay e kutiye e drabenge", "O doktori shay te mangel te ginaves o anav thaj kobor les."],
      ["Dikh cho mikrofono", "Besh ko chiti than. Te si tut kanenge kufiye, tho len."],
      ["Gindisar so ka phenes e doktoreske", "Katar kana naches e simptome thaj save draba lyan vorta."],
    ],
  },
};

interface OnCallQueueLauncherProps {
  queueToken?: string;
  initialPosition?: number;
}

/**
 * Virtual waiting room. Shows the place in line (announced politely to screen readers),
 * a calm progress bar that eases forward with each step (transform only, no loop),
 * a sound check, and a short checklist of what to prepare.
 */
export function OnCallQueueLauncher({ queueToken = "ONCALL-102", initialPosition = 2 }: OnCallQueueLauncherProps) {
  const router = useRouter();
  const { lang } = useSafeLanguage();
  const copy = queueCopy[lang] ?? queueCopy.ro;
  const [position, setPosition] = useState(initialPosition);
  const [doctorConnected, setDoctorConnected] = useState(false);
  const [soundTested, setSoundTested] = useState(false);
  const [prepChecks, setPrepChecks] = useState<boolean[]>([false, false, false]);
  const roomId = useRef(`oncall-${queueToken.toLowerCase()}`);
  const { isOnDuty } = useOnCallStatus();
  const voice = useReadAloud(lang);

  // Demo queue: one step forward after 8 s, the doctor joins after 16 s with a short tone.
  // Outside duty hours nobody is on call, so the line does not move and the hours are shown instead.
  useEffect(() => {
    if (!isOnDuty) return;
    const stepTimer = setTimeout(() => setPosition(1), 8000);
    const callTimer = setTimeout(() => {
      setPosition(0);
      setDoctorConnected(true);
      playSoundCheck();
    }, 16000);
    return () => {
      clearTimeout(stepTimer);
      clearTimeout(callTimer);
    };
  }, [isOnDuty]);

  const readParts = [
    ...(isOnDuty ? [copy.doctorWillTakeYou, copy.stayOnPage] : [copy.closedTitle, copy.closedBody]),
    copy.prepHeading,
    ...copy.steps.flatMap(([title, desc]) => [title, desc]),
  ];

  const progress = doctorConnected ? 1 : position >= 2 ? 0.35 : position === 1 ? 0.75 : 0.95;

  return (
    <main id="main-content" className="flex-1 bg-background py-8 sm:py-12">
      <Container>
        <div className="btn-row mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={withLangPrefix("/medic-online", lang)}
            className="press-row inline-flex min-h-11 max-w-full items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-body font-semibold text-muted-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] motion-reduce:transition-none hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.back}</span>
          </Link>
          {voice.available ? (
            <ListenButton
              uiLang={lang}
              autoRead
              isPlaying={voice.speaking}
              onToggle={() => (voice.speaking ? voice.stop() : voice.speak(readParts))}
            />
          ) : null}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <section className="rounded-xl border border-border bg-card p-6 sm:p-8">
            {isOnDuty ? (
              <>
                <h1 className="text-balance text-page text-foreground">{copy.doctorWillTakeYou}</h1>
                <p className="mt-2 text-body text-muted-foreground">{copy.stayOnPage}</p>

                <div className="mt-6 border-t border-border pt-6">
                  <div role="status" aria-live="polite" aria-atomic="true">
                    {/* Each change of place eases in where the last one stood: the wait reads as calm progress. */}
                    {doctorConnected ? (
                      <div key="ready" className="swap-in">
                        <p className="text-title font-semibold text-foreground">{copy.doctorReady}</p>
                        <p className="mt-0.5 text-body text-muted-foreground">{copy.pressButtonBelow}</p>
                      </div>
                    ) : (
                      <div key={`place-${position}`} className="swap-in">
                        <p className="text-title font-semibold text-foreground tabular-nums">{copy.positionText(position)}</p>
                        <p className="mt-0.5 text-body text-muted-foreground">{copy.estimatedTime(position)}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 h-1 w-full overflow-hidden rounded-sm bg-muted" aria-hidden="true">
                    <div
                      className="h-full w-full origin-left rounded-sm bg-sapphire transition-transform duration-[var(--dur-slower)] ease-[var(--ease-out-expo)] motion-reduce:transition-none dark:bg-sapphire-border"
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant="action"
                  size="lg"
                  fullWidth
                  onClick={() => router.push(withLangPrefix(`/medic-online/meet/${roomId.current}`, lang))}
                  className="mt-6 sm:px-5"
                >
                  <PhoneIcon className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 truncate">{doctorConnected ? copy.enterNow : copy.connectCall}</span>
                </Button>
              </>
            ) : (
              <>
                <h1 className="text-balance text-page text-foreground">{copy.closedTitle}</h1>
                <p className="mt-2 text-body text-muted-foreground tabular-nums">{copy.closedBody}</p>
                <Button
                  href={withLangPrefix("/medic-online/programare", lang)}
                  variant="action"
                  size="lg"
                  fullWidth
                  className="mt-6 sm:px-5"
                >
                  <CalendarIcon className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 truncate">{copy.book}</span>
                </Button>
              </>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <span className="text-meta text-muted-foreground" aria-live="polite">
                <span key={soundTested ? "ok" : "check"} className={soundTested ? "swap-in inline-block font-medium text-foreground" : "inline-block"}>
                  {soundTested ? copy.soundSuccess : copy.checkVolume}
                </span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  playSoundCheck();
                  setSoundTested(true);
                }}
                className="gap-1.5 px-3.5 py-1.5 font-medium"
              >
                <VolumeIcon className="h-4 w-4 shrink-0 text-sapphire" />
                <span className="min-w-0 truncate">{copy.testSoundButton}</span>
              </Button>
            </div>
          </section>

          <section aria-labelledby="queue-prep-heading" className="lg:sticky lg:top-[calc(var(--chrome-h,0px)+1.5rem)]">
            <h2 id="queue-prep-heading" className="text-balance text-title text-foreground">
              {copy.prepHeading}
            </h2>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
              {copy.steps.map(([title, desc], i) => (
                <li key={title} className="list-in" style={{ "--i": i } as CSSProperties}>
                  <label className="press-row flex min-h-12 cursor-pointer items-start gap-3 p-4 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] motion-reduce:transition-none hover:bg-muted/40">
                    <input
                      type="checkbox"
                      checked={prepChecks[i]}
                      onChange={() => setPrepChecks((prev) => prev.map((v, j) => (j === i ? !v : v)))}
                      className="mt-0.5 h-5 w-5 shrink-0 rounded border-border-control accent-sapphire focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                    <span>
                      {/* Done reads by a strike that eases in, not by colour alone. */}
                      <span
                        className={cn(
                          "block text-meta font-semibold line-through decoration-[1.5px] transition-[color,text-decoration-color] duration-[var(--dur-base)] ease-[var(--ease-out-calm)] motion-reduce:transition-none",
                          prepChecks[i] ? "text-muted-foreground decoration-muted-foreground" : "text-foreground decoration-transparent",
                        )}
                      >
                        {title}
                      </span>
                      <span className="mt-0.5 block text-body text-muted-foreground">{desc}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>
    </main>
  );
}
