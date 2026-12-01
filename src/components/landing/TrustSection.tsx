"use client";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getChromeCopy } from "@/components/layout/chrome-copy";
import { cn } from "@/lib/cn";
import { findHelpLinks } from "@/lib/i18n/find-help-links";
import { useLanguage } from "@/lib/i18n/language-context";
import { withLangPrefix } from "@/lib/i18n/routing";
import type { Lang } from "@/lib/i18n/translations";

const COMMITMENT_ACCENTS = [
  { rule: "bg-sapphire dark:bg-sapphire-border" },
  { rule: "bg-wellness dark:bg-wellness-border" },
  { rule: "bg-amber-care dark:bg-amber-care-border" },
] as const;

type SourceId = "oms" | "redi";

type SourceOrPartner = {
  id: SourceId;
  name: string;
  role: string;
  /** Public page for the source, opened in a new tab. */
  href?: string;
  hrefLabel?: string;
};

type TrustCopy = {
  title: string;
  subtitle: string;
  /** Heading over the commitments list, below the partner rows. */
  commitmentsTitle: string;
  /** Heading over the bottom contextual wayfinding links. */
  nextStepsTitle: string;
  /** Screen-reader hint on links that open in a new tab. */
  newTab: string;
  sources: SourceOrPartner[];
};

// Wording is limited to what is true without written permission: no emblems, no accreditation claims.
const COPY: Record<Lang, TrustCopy> = {
  ru: {
    title: "С кем мы работаем",
    subtitle:
      "Связываем вас с семейными врачами, больницами и медицинскими медиаторами. К каждому человеку относятся с уважением.",
    commitmentsTitle: "Что мы обещаем",
    nextStepsTitle: "Что вы можете сделать дальше",
    newTab: "открывается в новой вкладке",
    sources: [
      {
        id: "oms",
        name: "Всемирная организация здравоохранения",
        role: "Мы опираемся на открытые рекомендации ВОЗ о здоровье и профилактике.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "Европейский проект, который помогает людям проще попасть к врачу.",
      },
    ],
  },
  ro: {
    title: "Cu cine lucrăm",
    subtitle:
      "Te punem în legătură cu medici de familie, spitale și mediatori sanitari. Fiecare om e tratat cu respect.",
    commitmentsTitle: "Ce îți promitem",
    nextStepsTitle: "Ce poți face mai departe",
    newTab: "se deschide într-o filă nouă",
    sources: [
      {
        id: "oms",
        name: "Organizația Mondială a Sănătății",
        role: "Folosim recomandările publice OMS pentru sănătate și prevenție.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "Proiect european care te ajută să ajungi mai ușor la medic.",
      },
    ],
  },
  en: {
    title: "Who we work with",
    subtitle:
      "We connect you with family doctors, hospitals and health mediators. Everyone is treated with respect.",
    commitmentsTitle: "What we promise",
    nextStepsTitle: "Where to go next",
    newTab: "opens in a new tab",
    sources: [
      {
        id: "oms",
        name: "World Health Organization",
        role: "We use public WHO guidance on health and prevention.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "A European project that helps people reach a doctor more easily.",
      },
    ],
  },
  sq: {
    title: "Me kë punojmë",
    subtitle:
      "Të lidhim me mjekë familjeje, spitale dhe mediatorë shëndetësorë. Çdo njeri trajtohet me respekt.",
    commitmentsTitle: "Çfarë të premtojmë",
    nextStepsTitle: "Ku mund të shkosh më tej",
    newTab: "hapet në një skedë të re",
    sources: [
      {
        id: "oms",
        name: "Organizata Botërore e Shëndetësisë",
        role: "Mbështetemi në udhëzimet publike të OBSH-së për shëndetin dhe parandalimin.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "Projekt evropian që të ndihmon të arrish më lehtë te mjeku.",
      },
    ],
  },
  it: {
    title: "Con chi lavoriamo",
    subtitle:
      "Ti mettiamo in contatto con medici di famiglia, ospedali e mediatori sanitari. Ogni persona è trattata con rispetto.",
    commitmentsTitle: "Cosa ti promettiamo",
    nextStepsTitle: "Cosa puoi fare adesso",
    newTab: "si apre in una nuova scheda",
    sources: [
      {
        id: "oms",
        name: "Organizzazione Mondiale della Sanità",
        role: "Seguiamo le indicazioni pubbliche dell'OMS su salute e prevenzione.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "Progetto europeo che ti aiuta ad andare dal medico più facilmente.",
      },
    ],
  },
  hr: {
    title: "S kim surađujemo",
    subtitle:
      "Povezujemo te s obiteljskim liječnicima, bolnicama i zdravstvenim medijatorima. Prema svakome se odnosimo s poštovanjem.",
    commitmentsTitle: "Što ti obećavamo",
    nextStepsTitle: "Kamo dalje",
    newTab: "otvara se u novoj kartici",
    sources: [
      {
        id: "oms",
        name: "Svjetska zdravstvena organizacija",
        role: "Pratimo javne smjernice SZO-a o zdravlju i prevenciji.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "Europski projekt koji ti pomaže lakše doći do liječnika.",
      },
    ],
  },
  rom: {
    title: "Kasa keras buchi",
    subtitle:
      "Phandas tut familijake doktorensa, bolnitsensa thaj sastipnaske mediatorensa. Svako manush si dikhlo pakivasa.",
    commitmentsTitle: "So shinavas tuke",
    nextStepsTitle: "Kaj shaj te zhas maj dur",
    newTab: "phuterel pe ande jekh nevi rig",
    sources: [
      {
        id: "oms",
        name: "Lumjaki organizacia vash o sastipen",
        role: "Lijas le puterde sikavimata katar WHO vash o sastipen thaj o arakhimos.",
        href: "https://www.who.int/health-topics/health-promotion",
        hrefLabel: "who.int",
      },
      {
        id: "redi",
        name: "REDI",
        role: "Europako projekto so azhutinel le manushen te aresen maj lokhes ko doktori.",
      },
    ],
  },
};

const SOURCE_RULES: Record<SourceId, string> = {
  oms: "bg-sapphire dark:bg-sapphire-border",
  redi: "bg-amber-care dark:bg-amber-care-border",
};

/**
 * Who we work with and what we promise rendered directly on the open paper canvas using clean
 * hairlines (no giant outer card box, no decorative heading icons, no mobile accordion buttons
 * that wrap long partner names), closing with calm contextual wayfinding links into primary care tools.
 */
export function TrustSection() {
  const { lang, t } = useLanguage();
  const copy = COPY[lang] ?? COPY.ro;
  const chrome = getChromeCopy(lang);
  const findHelp = findHelpLinks(lang);

  return (
    <Section tone="paper" aria-labelledby="home-trust-title" className="py-10! sm:py-14! lg:py-16!">
      <Container>
        <div className="border-y border-border/80 dark:border-white/10">
          <div className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
            <div className="lg:col-span-4">
              <span aria-hidden="true" className="rule-draw mb-3.5 block h-0.5 w-8 bg-sapphire dark:bg-sapphire-border" />
              <h2 id="home-trust-title" className="text-balance text-section text-foreground [overflow-wrap:break-word] dark:text-paper">
                {copy.title}
              </h2>
              <p className="mt-2.5 text-pretty text-body leading-relaxed text-muted-foreground dark:text-mist">
                {copy.subtitle}
              </p>
            </div>

            <ul className="grid divide-y divide-border/80 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-8 dark:divide-white/10">
              {copy.sources.map((item) => (
                <li
                  key={item.id}
                  className="flex min-w-0 flex-col py-5 first:pt-0 last:pb-0 sm:px-6 sm:py-0 sm:first:pl-0 sm:last:pr-0 lg:px-7"
                >
                  <span aria-hidden="true" className={cn("rule-draw mb-3 block h-0.5 w-6", SOURCE_RULES[item.id])} />
                  <h3 className="text-balance text-title font-semibold text-foreground [overflow-wrap:break-word] dark:text-paper">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-pretty text-body leading-relaxed text-muted-foreground dark:text-mist">
                    {item.role}
                  </p>
                  {item.href ? (
                    <div className="mt-2.5">
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group -mx-2 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-body font-semibold text-sapphire transition-colors duration-(--dur-fast) ease-(--ease-out-calm) hover:bg-sapphire-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none dark:text-paper dark:hover:bg-white/10 dark:focus-visible:ring-paper"
                      >
                        <span className="link-draw">{item.hrefLabel}</span>
                        <span className="sr-only"> ({copy.newTab})</span>
                      </a>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border/80 py-8 lg:py-10 dark:border-white/10">
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <h3 className="text-title font-semibold text-foreground dark:text-paper">
                  {copy.commitmentsTitle}
                </h3>
              </div>

              <ul className="divide-y divide-border/80 lg:col-span-8 dark:divide-white/10">
                {t.landing.trustSection.commitments.map(({ title, description }, index) => {
                  const accent = COMMITMENT_ACCENTS[index % COMMITMENT_ACCENTS.length];
                  return (
                    <li
                      key={title}
                      className="flex min-w-0 flex-col gap-1.5 py-4 first:pt-0 last:pb-0 sm:grid sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-baseline sm:gap-6 sm:py-5"
                    >
                      <div>
                        <span aria-hidden="true" className={cn("rule-draw mb-2 block h-0.5 w-6", accent.rule)} />
                        <h4 className="text-balance text-body font-semibold text-foreground [overflow-wrap:break-word] dark:text-paper">
                          {title}
                        </h4>
                      </div>
                      <p className="text-pretty text-body leading-relaxed text-muted-foreground dark:text-mist">
                        {description}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="border-t border-border/80 py-7 lg:py-8 dark:border-white/10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <h3 className="text-body font-semibold text-foreground dark:text-paper">
                {copy.nextStepsTitle}
              </h3>
              <div className="btn-row flex flex-wrap items-center gap-2.5">
                <Button href={withLangPrefix("/medic-online", lang)} variant="action" size="md">
                  {chrome.liveDoctor}
                </Button>
                <Button href={withLangPrefix("/find-help", lang)} variant="outline" size="md">
                  {findHelp.nav}
                </Button>
                <Button href={withLangPrefix("/prescription-review", lang)} variant="outline" size="md">
                  {t.header.navMedicine}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
