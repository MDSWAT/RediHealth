import { healthContentLanguageNotice } from "@/lib/i18n/health-content-language";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  HEALTH_ARTICLE_PROSE_CLASS,
  HEALTH_ARTICLE_SECTION_H2_CLASS,
  HealthArticleBackLink,
  HealthArticleHeader,
  HealthArticleRelatedList,
  HealthArticleShell,
} from "@/components/health-information/HealthArticleShell";
import { MobileGuideJumpBar } from "@/components/health-information/MobileGuideJumpBar";
import { SubjectHeaderToolbar } from "@/components/health-information/SubjectHeaderToolbar";
import { TopicMetaBadge } from "@/components/health-information/TopicMetaBadge";
import { TopicNextSteps } from "@/components/health-information/TopicNextSteps";
import { formatHealthArticleTitle, healthArticleIndex, healthArticlePath } from "@/lib/data/health-article-index";
import { getHealthArticle } from "@/lib/data/health-articles";
import { healthSummaryPath, informedHealthAreas } from "@/lib/data/informedhealth-directory";
import { healthArticleCopy } from "@/lib/i18n/health-article-translations";
import { getRequestLang, withLangPrefix } from "@/lib/i18n/server-routing";
import { languages } from "@/lib/i18n/translations";
import { getSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ article: string }> };
export function generateStaticParams() { return healthArticleIndex.map(item => ({ article: item.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { article: id } = await params;
  const lang = await getRequestLang();
  const article = await getHealthArticle(lang, id);
  if (!article) return {};
  const displayTitle = formatHealthArticleTitle(article, lang, article.title);
  const origin = getSiteUrl();
  return { title: `${displayTitle} - RediHealth`, description: article.intro,
    alternates: { canonical: `${origin}${withLangPrefix(healthArticlePath(id), lang)}`,
      languages: Object.fromEntries(languages.map(l => [l.code, `${origin}${withLangPrefix(healthArticlePath(id), l.code)}`])) } };
}

export default async function HealthArticlePage({ params }: Props) {
  const { article: id } = await params;
  const lang = await getRequestLang();
  const article = await getHealthArticle(lang, id);
  if (!article) notFound();
  const displayTitle = formatHealthArticleTitle(article, lang, article.title);
  const copy = healthArticleCopy[lang];
  const areas = informedHealthAreas.filter(area => article.areaIds.includes(area.id));
  const related = healthArticleIndex.filter(item => item.id !== id && item.areaIds.some(area => article.areaIds.includes(area))).slice(0, 3);
  const narrationText = [
    displayTitle,
    article.intro,
    ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ].join(". ");
  const wordCount = narrationText.trim().split(/\s+/).length;
  const readMinutes = Math.max(3, Math.round(wordCount / 180));
  const audioMinutes = Math.max(3, Math.round(wordCount / 145));
  const toc = {
    ariaLabel: copy.contents,
    items: [
      ...article.sections.map((section, i) => ({
        href: `#article-section-${i}`,
        label: section.heading,
      })),
      ...(article.examples.length > 0 ? [{ href: "#article-examples", label: copy.examples }] : []),
      ...(article.questions.length > 0 ? [{ href: "#article-questions", label: copy.questions }] : []),
    ],
  };

  return (
    <main id="main-content" className="flex-1">
      {/* Long read: a hairline under the header fills as the page is read. */}
      <div className="read-progress" aria-hidden="true" />
      <article lang={article.contentLanguage}>
      <HealthArticleShell className="pt-5 pb-0 sm:pt-8 sm:pb-0">
        <HealthArticleBackLink
          href={withLangPrefix("/health-information#health-topics", lang)}
          label={copy.back}
        />
          <HealthArticleHeader
            title={displayTitle}
            lead={article.intro}
            reviewNote={copy.review}
            languageNotice={healthContentLanguageNotice(lang, article.contentLanguage)}
            noticeLang={lang}
            meta={
              <TopicMetaBadge
                bordered={false}
                lang={lang}
                readMinutes={readMinutes}
                audioMinutes={audioMinutes}
              />
            }
            actions={
              <SubjectHeaderToolbar
                uiLang={lang}
                contentLang={article.contentLanguage}
                textToSpeak={narrationText}
                saveTitle={displayTitle}
              />
            }
          />

      </HealthArticleShell>

      {/* Same section bar as the guides: under the site header, it stays visible and follows the reading. */}
      <MobileGuideJumpBar
        ariaLabel={toc.ariaLabel}
        sections={toc.items.map((item) => ({ id: item.href.slice(1), label: item.label }))}
      />

      <HealthArticleShell className="pt-6 sm:pt-8">

          {article.sections.map((section, i) => (
            <section key={i} aria-labelledby={`article-section-${i}`} className="mt-10 first:mt-0">
              <h2 id={`article-section-${i}`} className={HEALTH_ARTICLE_SECTION_H2_CLASS}>
                {section.heading}
              </h2>
              {section.paragraphs.map((p, j) => (
                <p key={j} className={`mt-4 ${HEALTH_ARTICLE_PROSE_CLASS}`}>
                  {p}
                </p>
              ))}
            </section>
          ))}

          {article.examples.length > 0 && (
            <section aria-labelledby="article-examples" className="mt-10">
              <h2 id="article-examples" className={HEALTH_ARTICLE_SECTION_H2_CLASS}>
                {copy.examples}
              </h2>
              <p className="mt-3 max-w-(--measure-reading) text-body text-muted-foreground">
                {copy.exampleNote}
              </p>
              <div
                className={
                  article.examples.length >= 2
                    ? "mt-5 grid grid-cols-1 gap-5 md:grid-cols-2"
                    : "mt-5 space-y-5"
                }
              >
                {article.examples.map((example, i) => (
                  <div key={i} className="rounded-xl border border-border bg-card p-5 sm:p-6 print:break-inside-avoid">
                    <h3 className="text-title font-semibold text-foreground">{example.title}</h3>
                    <p className={`mt-2.5 ${HEALTH_ARTICLE_PROSE_CLASS}`}>{example.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {article.questions.length > 0 && (
            <section aria-labelledby="article-questions" className="mt-10">
              <h2 id="article-questions" className={HEALTH_ARTICLE_SECTION_H2_CLASS}>
                {copy.questions}
              </h2>
              <ul className="mt-4 max-w-(--measure-reading) list-disc space-y-3.5 pl-6 text-reading text-foreground">
                {article.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </section>
          )}

          <HealthArticleRelatedList
            heading={copy.related}
            ariaLabel={copy.related}
            items={[
              ...related.map((item) => ({
                key: `article-${item.id}`,
                href: withLangPrefix(healthArticlePath(item.id), lang),
                title: formatHealthArticleTitle(item, lang),
              })),
              ...areas.map((area) => ({
                key: `area-${area.id}`,
                href: withLangPrefix(`${healthSummaryPath(area.id)}#topic-articles`, lang),
                title: area.titles[lang],
                emphasized: true,
              })),
            ]}
          />

          <TopicNextSteps lang={lang} topicTitle={article.title} className="mt-12" />

          <footer aria-labelledby="article-sources" className="mt-12 border-t border-border pt-8">
            <h2 id="article-sources" className="text-title font-semibold text-foreground">
              {copy.sources}
            </h2>
            <p className="mt-3 max-w-(--measure-reading) text-body text-muted-foreground">
              {copy.authorship}
            </p>
            <p className="mt-3 max-w-(--measure-reading) text-body text-muted-foreground">
              {copy.sourceLanguage}
            </p>
            <ul className="mt-3 space-y-1">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    hrefLang="en"
                    className="inline-flex min-h-11 max-w-full items-center gap-2 text-body font-semibold text-sapphire underline underline-offset-4 hover:text-sapphire-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-sapphire-border dark:hover:text-paper"
                  >
                    <span className="min-w-0 [overflow-wrap:anywhere]">{source.label}</span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0 -rotate-45" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </footer>
      </HealthArticleShell>
      </article>
    </main>
  );
}
