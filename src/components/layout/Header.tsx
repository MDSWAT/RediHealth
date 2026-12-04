"use client";

import { UniversalEmergencyBanner } from "@/components/layout/UniversalEmergencyBanner";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession } from "next-auth/react";
import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import {
  AiAssistantIcon,
  ChevronDownIcon,
  CloseIcon,
  DownloadIcon,
  HomeIcon,
  MenuIcon,
  PhoneIcon,
  RefreshIcon,
  SearchIcon,
  UserIcon,
  VideoIcon,
} from "@/components/ui/icons";
import { AI_CHAT_COPY } from "@/components/health-assistant/ai-chat-copy";
import {
  feedbackTriggerCopy,
  openReportIssue,
  openSiteFeedback,
  reportIssueTriggerCopy,
} from "@/components/layout/chrome-widget-events";
import { ComfortMenu } from "@/components/layout/ComfortMenu";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import {
  NAV_LINK_ICONS,
  NAV_SHORT_LABELS,
  type NavLinkHref,
} from "@/components/layout/nav-links";
import {
  CAPSULE_PANEL,
  capsuleCloseItem,
  capsuleDivider,
  capsuleItem,
  capsuleSurface,
} from "@/components/layout/chrome-capsule";
import { CapsuleGlidePlate, useCapsuleGlide } from "@/components/layout/CapsuleGlide";
import { getChromeCopy } from "@/components/layout/chrome-copy";
import {
  getSmartSearchTriggerCopy,
  openSmartSearch,
  preloadSmartSearch,
} from "@/components/search/smart-search-events";
import { cn } from "@/lib/cn";
import { errorTranslations } from "@/lib/i18n/error-translations";
import { useLanguage } from "@/lib/i18n/language-context";
import { getPwaCopy } from "@/lib/i18n/pwa-copy";
import { withLangPrefix, stripLangFromPathname } from "@/lib/i18n/routing";
import { findHelpLinks } from "@/lib/i18n/find-help-links";
import { applyPwaUpdate, openPwaInstall, usePwaSnapshot } from "@/lib/pwa/pwa-state";
import { useOnlineStatus } from "@/lib/pwa/use-online-status";

const EmergencyDialerGate = dynamic(
  () => import("@/components/emergency/EmergencyDialerGate").then((mod) => mod.EmergencyDialerGate),
  { ssr: false },
);

const FOCUSABLE_SELECTOR =
  'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

/** Shared focus ring of the phone menu rows: sapphire on paper, paper on ink. */
const DRAWER_FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring dark:focus-visible:ring-paper";
const DRAWER_ROW_MOTION =
  "press-row transition-colors duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none";

type NavDestination = {
  label: string;
  href: NavLinkHref;
  subtext: string;
};

/**
 * Site header: four calm primary destinations on desktop plus a progressive-disclosure
 * "More tools" menu holding secondary care tools, paired with a four-control utility capsule
 * (Search, Accessibility, Language, Account) and a hairline-organized mobile drawer.
 */
export function Header({ emergencyDismissed = false }: { emergencyDismissed?: boolean } = {}) {
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const toolsMenuRef = useRef<HTMLLIElement>(null);
  const toolsButtonRef = useRef<HTMLButtonElement>(null);
  const toolsPanelId = useId();
  const mobileMorePanelId = useId();
  const { trackRef: glideTrackRef, plateRef: glidePlateRef } = useCapsuleGlide<HTMLDivElement>();

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => {
      const pinned = getComputedStyle(el).position === "sticky";
      const measured = el.getBoundingClientRect().height;
      const height = pinned && measured > 0 ? `${measured}px` : "0px";
      root.style.setProperty("--site-header-h", height);
      root.style.setProperty("--site-header-slim-h", height);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    window.addEventListener("resize", publish);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", publish);
      root.style.removeProperty("--site-header-h");
      root.style.removeProperty("--site-header-slim-h");
    };
  }, []);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrawerSection, setOpenDrawerSection] = useState<"language" | "more" | "comfort" | null>(null);
  const [openHeaderMenu, setOpenHeaderMenu] = useState<"tools" | "comfort" | "language" | null>(null);
  const [drawerHeight, setDrawerHeight] = useState<number | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [dialerOpen, setDialerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() || "/";
  const currentPath = stripLangFromPathname(pathname);
  const { lang, t } = useLanguage();
  const tHeader = t.header;
  const chrome = getChromeCopy(lang);
  const aiCopy = AI_CHAT_COPY[lang] ?? AI_CHAT_COPY.ro;
  const isLiveDoctorActive = currentPath === "/medic-online" || currentPath.startsWith("/medic-online/");
  const isAiAssistantActive = currentPath === "/ai-assistant" || currentPath.startsWith("/ai-assistant/");
  const searchCopy = getSmartSearchTriggerCopy(lang);
  const isOnline = useOnlineStatus();
  const pwa = usePwaSnapshot();
  const pwaCopy = getPwaCopy(lang);
  const showInstallTrigger = !pwa.isStandalone && !pwa.hasUpdate;
  const pwaTriggerLabel = showInstallTrigger
    ? pwaCopy.installButton
    : pwa.isRefreshing
      ? pwaCopy.refreshingApp
      : pwa.hasUpdate
        ? pwaCopy.updateNow
        : pwaCopy.refreshApp;

  // Transparent over the dark landing hero at the top of the page; transitions to the solid
  // blurred bar on scroll, on inner pages, or while the white mobile drawer is open.
  const isTransparent = currentPath === "/" && !scrolled && !mobileOpen;
  const onDarkBar = isTransparent;
  const toolsOpen = openHeaderMenu === "tools";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currentPath]);

  useEffect(() => {
    if (!toolsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!toolsMenuRef.current?.contains(event.target as Node)) {
        setOpenHeaderMenu((prev) => (prev === "tools" ? null : prev));
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenHeaderMenu((prev) => (prev === "tools" ? null : prev));
        toolsButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [toolsOpen]);

  useEffect(() => {
    if (typeof document === "undefined" || !document.cookie.includes("session-token")) {
      return;
    }
    void getSession()
      .then((session) => setAuthenticated(Boolean(session)))
      .catch(() => setAuthenticated(false));
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    if (mobileMenuRef.current) {
      mobileMenuRef.current.scrollTop = 0;
    }
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const fit = () => {
      const largeText = ["large", "xl"].includes(document.documentElement.dataset.textScale ?? "");
      if (window.innerWidth >= (largeText ? 1280 : 1024)) {
        setOpenDrawerSection(null);
        setMobileOpen(false);
        return;
      }
      const bottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
      setDrawerHeight(Math.max(0, Math.ceil(window.innerHeight - bottom) + 1));
    };

    const handlePopState = () => {
      setOpenDrawerSection(null);
      setMobileOpen(false);
    };

    const focusRaf = window.requestAnimationFrame(() => {
      const container = mobileMenuRef.current;
      if (!container) return;
      const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenDrawerSection(null);
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const container = headerRef.current;
      if (!container) return;
      const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.closest("[inert]") && el.offsetParent !== null,
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusRaf);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("resize", fit);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const closeMobile = () => {
    setOpenDrawerSection(null);
    setMobileOpen(false);
  };
  const closeMobileAndRestoreFocus = () => {
    setOpenDrawerSection(null);
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  };

  const handleToolsBlur = (event: FocusEvent<HTMLLIElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) {
      setOpenHeaderMenu((prev) => (prev === "tools" ? null : prev));
    }
  };

  const shortLabels = NAV_SHORT_LABELS[lang] ?? NAV_SHORT_LABELS.ro;

  // Desktop primary bar: 4 everyday care destinations.
  const desktopPrimaryLinks: NavDestination[] = [
    { label: tHeader.navSymptoms, href: "/health-check", subtext: tHeader.navSymptomsSub },
    { label: findHelpLinks(lang).nav, href: "/find-help", subtext: findHelpLinks(lang).navDescription },
    { label: chrome.liveDoctor, href: "/medic-online", subtext: chrome.liveDoctorSub },
    { label: tHeader.navAfla, href: "/health-information", subtext: tHeader.navAflaSub },
  ];

  // Desktop progressive-disclosure "More tools" menu: every remaining care tool with a concise one-line subtitle.
  const desktopMoreLinks: NavDestination[] = [
    { label: tHeader.navMedicine, href: "/prescription-review", subtext: chrome.medicineSub },
    ...(isOnline ? [{ label: aiCopy.navLabel, href: "/ai-assistant" as const, subtext: chrome.aiAssistantSub }] : []),
    { label: tHeader.forMediators, href: "/mediatori", subtext: chrome.mediatorSub },
    { label: chrome.doctorAndPapers, href: "/health-assistant", subtext: chrome.doctorAndPapersSub },
    { label: tHeader.getHelp, href: "/get-help", subtext: chrome.askPersonSub },
    { label: tHeader.navStiri, href: "/stiri", subtext: chrome.newsSub },
  ];

  // Mobile drawer: Live doctor and AI assistant sit directly above, so the 4 upfront list links cover
  // Symptoms, Find care, Learn, and Health mediator; secondary tools fold under "More tools and news".
  const mobileCoreLinks: NavDestination[] = [
    { label: tHeader.navSymptoms, href: "/health-check", subtext: tHeader.navSymptomsSub },
    { label: findHelpLinks(lang).nav, href: "/find-help", subtext: findHelpLinks(lang).navDescription },
    { label: tHeader.navAfla, href: "/health-information", subtext: tHeader.navAflaSub },
    { label: tHeader.forMediators, href: "/mediatori", subtext: tHeader.forMediatorsSub },
  ];

  const mobileMoreLinks: NavDestination[] = [
    { label: tHeader.navMedicine, href: "/prescription-review", subtext: tHeader.navMedicineSub },
    { label: chrome.doctorAndPapers, href: "/health-assistant", subtext: chrome.doctorAndPapersSub },
    { label: tHeader.getHelp, href: "/get-help", subtext: chrome.askPersonSub },
    { label: tHeader.navStiri, href: "/stiri", subtext: tHeader.navStiriSub },
  ];

  const isActiveHref = (href: string) => {
    if (href === "/stiri") {
      return (
        currentPath === "/stiri" ||
        currentPath.startsWith("/stiri/") ||
        currentPath === "/news" ||
        currentPath.startsWith("/news/")
      );
    }
    return currentPath === href || (href !== "/" && currentPath.startsWith(`${href}/`));
  };

  const isAnyDesktopMoreActive = desktopMoreLinks.some((item) => isActiveHref(item.href));
  const isAnyMobileMoreActive = mobileMoreLinks.some((item) => isActiveHref(item.href));
  const mobileMoreOpen = openDrawerSection === "more";

  const portalLink = authenticated
    ? { href: "/panel", label: tHeader.medicalPanel }
    : { href: "/contul-meu", label: tHeader.myAccount };

  const isPortalActive = isActiveHref(portalLink.href);
  const isHomeActive = currentPath === "/";
  const homeLabel = (errorTranslations[lang] ?? errorTranslations.ro).home;
  const containerSize = "default";

  return (
    <>
      <header
        ref={headerRef}
        data-transparent={isTransparent ? "true" : undefined}
        className={cn(
          "site-header sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-(--dur-base) ease-(--ease-out-calm) motion-reduce:transition-none dark:[--color-border:rgb(255_255_255/0.1)]",
          isTransparent
            ? "border-b border-transparent bg-transparent text-paper shadow-none"
            : mobileOpen
              ? "border-b border-border/80 bg-white text-foreground shadow-none dark:border-white/10 dark:bg-ink-950 dark:text-paper"
              : cn(
                  "border-b border-border/85 bg-background/95 text-foreground backdrop-blur-xl supports-[backdrop-filter]:bg-background/86 dark:border-white/10 dark:bg-ink-950/92 dark:text-paper",
                  scrolled
                    ? "shadow-[0_1px_0_0_var(--color-border),0_10px_24px_-18px_oklch(0.2_0.03_255/0.35)]"
                    : "shadow-2xs",
                ),
        )}
      >
        {!mobileOpen && (
          <UniversalEmergencyBanner tone={isTransparent ? "dark" : "light"} size={containerSize} initiallyDismissed={emergencyDismissed} />
        )}
        <Container
          size={containerSize}
          data-header-bar=""
          className="max-w-[80rem] pt-2.5 max-md:pt-1 max-sm:px-3 max-[359px]:px-2 2xl:max-w-[96rem] 2xl:px-5"
        >
          <div className="flex h-16 items-center justify-between gap-1 max-md:h-14 sm:gap-3 2xl:gap-2">
            <Logo
              className="min-h-11 shrink-0 whitespace-nowrap"
              tone={isTransparent ? "light" : "default"}
              href={withLangPrefix("/", lang)}
              label={chrome.homeLink}
              onClick={closeMobile}
            />

            {/* Desktop destinations (lg+): 4 calm primary links + progressive-disclosure More tools menu */}
            <nav aria-label={chrome.primaryNav} data-desktop-nav="" className="hidden min-w-0 lg:block">
              <ul className="flex items-center gap-0.5 xl:gap-1">
                {desktopPrimaryLinks.map((link) => {
                  const isActive = isActiveHref(link.href);
                  const navLabel = shortLabels[link.href];

                  return (
                    <li key={link.href}>
                      <Link
                        href={withLangPrefix(link.href, lang)}
                        onClick={() => setOpenHeaderMenu(null)}
                        aria-current={isActive ? "page" : undefined}
                        title={link.label}
                        className={cn(
                          "tab-ink relative flex min-h-11 items-center rounded-lg px-2.5 py-1.5 whitespace-nowrap text-[0.9375rem] xl:px-3 transition-colors duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2",
                          isTransparent
                            ? isActive
                              ? "font-semibold text-white focus-visible:ring-paper/70"
                              : "font-medium text-paper/85 hover:bg-white/10 hover:text-white focus-visible:ring-paper/70"
                            : isActive
                              ? "font-semibold text-rose-ink focus-visible:ring-ring dark:text-paper dark:focus-visible:ring-paper"
                              : "font-medium text-foreground/85 hover:bg-muted hover:text-foreground focus-visible:ring-ring dark:text-paper/80 dark:hover:bg-white/10 dark:hover:text-paper dark:focus-visible:ring-paper",
                        )}
                      >
                        <span>{navLabel}</span>
                      </Link>
                    </li>
                  );
                })}

                <li ref={toolsMenuRef} onBlur={handleToolsBlur} className="relative">
                  <button
                    ref={toolsButtonRef}
                    type="button"
                    aria-expanded={toolsOpen}
                    aria-controls={toolsPanelId}
                    data-active={isAnyDesktopMoreActive ? "true" : undefined}
                    data-more-tools-trigger=""
                    onClick={() =>
                      setOpenHeaderMenu((prev) => (prev === "tools" ? null : "tools"))
                    }
                    className={cn(
                      "tab-ink relative inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 py-1.5 whitespace-nowrap text-[0.9375rem] xl:px-3 transition-colors duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2",
                      isTransparent
                        ? isAnyDesktopMoreActive || toolsOpen
                          ? "bg-white/10 font-semibold text-white focus-visible:ring-paper/70"
                          : "font-medium text-paper/85 hover:bg-white/10 hover:text-white focus-visible:ring-paper/70"
                        : isAnyDesktopMoreActive || toolsOpen
                          ? "bg-muted/80 font-semibold text-rose-ink focus-visible:ring-ring dark:bg-white/10 dark:text-paper dark:focus-visible:ring-paper"
                          : "font-medium text-foreground/85 hover:bg-muted hover:text-foreground focus-visible:ring-ring dark:text-paper/80 dark:hover:bg-white/10 dark:hover:text-paper dark:focus-visible:ring-paper",
                    )}
                  >
                    <span>{chrome.moreTools}</span>
                    <ChevronDownIcon
                      className={cn(
                        "h-4 w-4 shrink-0 opacity-75 transition-transform duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none",
                        toolsOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id={toolsPanelId}
                    inert={!toolsOpen}
                    data-open={toolsOpen}
                    style={{ "--panel-origin": "top left" } as CSSProperties}
                    className={cn(
                      CAPSULE_PANEL,
                      "capsule-panel absolute left-0 top-full z-50 mt-3 w-max min-w-[19rem] max-w-[min(24rem,calc(100vw-2rem))] p-2",
                    )}
                  >
                    <ul className="divide-y divide-border/60 dark:divide-white/10">
                      {desktopMoreLinks.map((item) => {
                        const isActive = isActiveHref(item.href);
                        const NavIcon = NAV_LINK_ICONS[item.href];
                        return (
                          <li key={item.href}>
                            <Link
                              href={withLangPrefix(item.href, lang)}
                              aria-current={isActive ? "page" : undefined}
                              onClick={() => setOpenHeaderMenu(null)}
                              className={cn(
                                "flex min-h-12 items-start gap-3 rounded-(--radius-control) px-3 py-2.5 text-left transition-colors duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring dark:focus-visible:ring-paper",
                                isActive
                                  ? "bg-sapphire-soft/80 text-sapphire dark:bg-white/12 dark:text-paper"
                                  : "text-foreground hover:bg-muted/80 dark:text-paper dark:hover:bg-white/[0.07]",
                              )}
                            >
                              <NavIcon
                                className={cn(
                                  "mt-0.5 h-4.5 w-4.5 shrink-0",
                                  isActive
                                    ? "text-sapphire dark:text-sapphire-border"
                                    : "text-muted-foreground dark:text-mist",
                                )}
                                aria-hidden="true"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block whitespace-nowrap text-[0.9375rem] font-semibold leading-snug">
                                  {item.label}
                                </span>
                                <span className="mt-0.5 block whitespace-nowrap text-meta font-normal leading-snug text-muted-foreground dark:text-mist">
                                  {item.subtext}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              </ul>
            </nav>

            {/* One capsule holds the 4 utilities: Search, Accessibility, Language, Account. */}
            <div
              ref={glideTrackRef}
              className={cn(
                capsuleSurface(onDarkBar),
                "shrink-0",
                mobileOpen && "max-md:border-transparent max-md:p-0 max-md:shadow-none max-md:before:hidden",
              )}
            >
              {!mobileOpen ? <CapsuleGlidePlate plateRef={glidePlateRef} onHero={onDarkBar} /> : null}
              <div className="hidden shrink-0 items-center gap-0.5 md:flex">
                <button
                  type="button"
                  onPointerEnter={preloadSmartSearch}
                  onFocus={preloadSmartSearch}
                  onClick={() => {
                    setOpenHeaderMenu(null);
                    openSmartSearch();
                  }}
                  aria-keyshortcuts="Meta+k Control+k /"
                  aria-label={searchCopy.triggerLabel}
                  title={searchCopy.triggerLabel}
                  data-capsule-item=""
                  data-search-trigger=""
                  data-testid="header-search-trigger"
                  className={cn(capsuleItem(onDarkBar), "pl-3.5 pr-3.5 text-[0.9375rem]")}
                >
                  <SearchIcon className="h-4.5 w-4.5 shrink-0 opacity-85" aria-hidden="true" />
                  <span>{searchCopy.triggerLabel}</span>
                </button>
                <span aria-hidden="true" className={capsuleDivider(onDarkBar)} />
                <ComfortMenu
                  tone={onDarkBar ? "light" : "default"}
                  open={openHeaderMenu === "comfort"}
                  onOpenChange={(next) =>
                    setOpenHeaderMenu((prev) => (next ? "comfort" : prev === "comfort" ? null : prev))
                  }
                  onDone={() => setOpenHeaderMenu(null)}
                />
                <LanguageSelector
                  tone={onDarkBar ? "light" : "default"}
                  open={openHeaderMenu === "language"}
                  onOpenChange={(next) =>
                    setOpenHeaderMenu((prev) => (next ? "language" : prev === "language" ? null : prev))
                  }
                  onNavigate={() => setOpenHeaderMenu(null)}
                />
                <span aria-hidden="true" className={capsuleDivider(onDarkBar)} />

                <Link
                  href={withLangPrefix(portalLink.href, lang)}
                  onClick={() => {
                    setOpenHeaderMenu(null);
                    if (mobileOpen) closeMobile();
                  }}
                  aria-current={isPortalActive ? "page" : undefined}
                  aria-label={portalLink.label}
                  title={portalLink.label}
                  data-capsule-item=""
                  className={cn(capsuleItem(onDarkBar, isPortalActive), "w-11")}
                >
                  <UserIcon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>

              {/* Mobile utilities: search and accessibility sit beside the menu button while closed */}
              {!mobileOpen && (
                <div className="flex items-center gap-0.5 md:hidden">
                  <button
                    type="button"
                    onPointerEnter={preloadSmartSearch}
                    onFocus={preloadSmartSearch}
                    onClick={() => {
                      setOpenHeaderMenu(null);
                      openSmartSearch();
                    }}
                    aria-label={searchCopy.triggerLabel}
                    title={searchCopy.triggerLabel}
                    data-capsule-item=""
                    data-search-trigger=""
                    className={cn(capsuleItem(onDarkBar), "w-11")}
                  >
                    <SearchIcon className="h-4.5 w-4.5 shrink-0 opacity-85" aria-hidden="true" />
                    <span className="sr-only">{searchCopy.triggerLabel}</span>
                  </button>
                  <ComfortMenu tone={onDarkBar ? "light" : "default"} />
                  <span
                    aria-hidden="true"
                    className={cn(capsuleDivider(onDarkBar), "max-[359px]:hidden")}
                  />
                </div>
              )}

              {/* Menu / Close button (phones and portrait tablets, below lg) */}
              <button
                ref={menuButtonRef}
                type="button"
                data-capsule-item=""
                data-header-trigger=""
                title={mobileOpen ? tHeader.closeMenu : tHeader.openMenu}
                className={cn(
                  mobileOpen ? capsuleCloseItem() : capsuleItem(onDarkBar, false),
                  "gap-1.5 px-3 whitespace-nowrap text-meta font-semibold max-[359px]:gap-1 max-[359px]:px-2.5 lg:hidden",
                )}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                onClick={() => {
                  setOpenHeaderMenu(null);
                  setMobileOpen((open) => {
                    if (open) setOpenDrawerSection(null);
                    return !open;
                  });
                }}
              >
                {mobileOpen ? (
                  <CloseIcon key="close" className="h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <MenuIcon key="menu" className="h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <span>{mobileOpen ? chrome.closeWord : chrome.menuWord}</span>
              </button>
            </div>
          </div>
        </Container>

        {/* Scrim behind the phone/tablet menu, anchored below the header. */}
        <div
          aria-hidden="true"
          data-menu-scrim=""
          onClick={closeMobileAndRestoreFocus}
          style={{ top: "var(--site-header-h, 4rem)" }}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 bg-ink-950/45 transition-[opacity,visibility] duration-(--dur-base) ease-(--ease-out-calm) motion-reduce:transition-none print:hidden lg:hidden",
            mobileOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
          )}
        />

        {/* Phone/tablet menu: open white canvas organized by clean hairlines. */}
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal={mobileOpen ? "true" : undefined}
          aria-label={chrome.primaryNav}
          inert={!mobileOpen}
          style={{ height: drawerHeight ?? "calc(100dvh - var(--site-header-h, 4rem))" }}
          className={cn(
            "absolute inset-x-0 top-full z-50 overflow-y-auto overscroll-contain bg-white text-foreground dark:bg-ink-950 dark:text-paper print:hidden lg:hidden",
            "transition-[opacity,translate,visibility] duration-(--dur-base) ease-(--ease-out-expo) motion-reduce:transition-none",
            mobileOpen
              ? "visible translate-y-0 opacity-100"
              : "pointer-events-none invisible -translate-y-2 opacity-0",
          )}
        >
          <Container className="flex min-h-full flex-col gap-3 pt-2">
            {/* Language first: single hairline row so a reader finds their language right away. */}
            <div
              style={{ "--i": 0 } as CSSProperties}
              className={cn(
                mobileOpen && "list-in",
                "border-b border-border/80 pb-2 dark:border-white/10 md:hidden",
              )}
            >
              <LanguageSelector
                variant="drawer"
                listRow
                open={openDrawerSection === "language"}
                onOpenChange={(next) =>
                  setOpenDrawerSection((prev) => (next ? "language" : prev === "language" ? null : prev))
                }
                onNavigate={closeMobile}
              />
            </div>

            {/* Featured care pair: Live doctor (sapphire) and AI assistant (clean outlined surface). */}
            <div
              style={{ "--i": 1 } as CSSProperties}
              data-drawer-care-grid=""
              className={cn(
                mobileOpen && "list-in",
                isOnline ? "grid grid-cols-1 gap-2 min-[380px]:grid-cols-2" : "grid grid-cols-1 gap-2",
              )}
            >
              <Link
                href={withLangPrefix("/medic-online", lang)}
                aria-current={isLiveDoctorActive ? "page" : undefined}
                onClick={closeMobile}
                className={cn(
                  "btn-sheen press-solid flex min-h-19 min-w-0 flex-col justify-between rounded-(--radius-control) bg-sapphire p-3.5 text-white transition-colors duration-(--dur-fast) ease-(--ease-out-calm) hover:bg-sapphire-light motion-reduce:transition-none",
                  DRAWER_FOCUS,
                  isLiveDoctorActive && "ring-2 ring-white/50 ring-inset",
                )}
              >
                <span className="flex items-center gap-2">
                  <VideoIcon className="h-4.5 w-4.5 shrink-0 text-white" aria-hidden="true" />
                  <span className="font-display text-[0.9375rem] font-semibold leading-tight tracking-[-0.015em] text-white">
                    {chrome.liveDoctor}
                  </span>
                </span>
                <span className="mt-1.5 block text-[0.8125rem] leading-snug text-on-sapphire-muted [overflow-wrap:break-word]">
                  {chrome.liveDoctorSub}
                </span>
              </Link>

              {isOnline && (
                <Link
                  href={withLangPrefix("/ai-assistant", lang)}
                  aria-current={isAiAssistantActive ? "page" : undefined}
                  onClick={closeMobile}
                  className={cn(
                    "press-row flex min-h-19 min-w-0 flex-col justify-between rounded-(--radius-control) border border-border-control/75 bg-surface-card p-3.5 text-foreground transition-colors duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none dark:border-white/20 dark:bg-ink-900 dark:text-paper",
                    DRAWER_FOCUS,
                    isAiAssistantActive
                      ? "border-sapphire bg-sapphire-soft/90 dark:border-sapphire-border dark:bg-sapphire/25"
                      : "hover:border-sapphire/50 hover:bg-sapphire-soft/45 dark:hover:bg-white/[0.06]",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <AiAssistantIcon
                      className="h-4.5 w-4.5 shrink-0 text-sapphire dark:text-sapphire-border"
                      aria-hidden="true"
                    />
                    <span className="font-display text-[0.9375rem] font-semibold leading-tight tracking-[-0.015em] text-foreground dark:text-paper">
                      {aiCopy.navLabel}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-[0.8125rem] font-normal leading-snug text-muted-foreground [overflow-wrap:break-word] dark:text-mist">
                    {chrome.aiAssistantSub}
                  </span>
                </Link>
              )}
            </div>

            {/* 4 core destinations + collapsible More tools and news, structured by hairlines. */}
            <nav
              aria-label={chrome.primaryNav}
              style={{ "--i": 2 } as CSSProperties}
              className={cn(mobileOpen && "list-in")}
            >
              <ul className="divide-y divide-border/75 border-y border-border/80 dark:divide-white/10 dark:border-white/10">
                {mobileCoreLinks.map((link) => {
                  const isActive = isActiveHref(link.href);
                  const NavIcon = NAV_LINK_ICONS[link.href];
                  const isMediatorLink = link.href === "/mediatori";

                  return (
                    <li key={link.href}>
                      <Link
                        href={withLangPrefix(link.href, lang)}
                        aria-current={isActive ? "page" : undefined}
                        onClick={closeMobile}
                        className={cn(
                          "flex min-h-12 w-full items-center gap-3 rounded-lg px-2 py-2",
                          DRAWER_ROW_MOTION,
                          DRAWER_FOCUS,
                          isActive
                            ? "bg-sapphire-soft/75 font-bold text-sapphire dark:bg-sapphire/25 dark:text-sapphire-border"
                            : "font-semibold text-foreground hover:bg-sapphire-soft/40 dark:text-paper/92 dark:hover:bg-white/[0.05]",
                        )}
                      >
                        <NavIcon
                          className={cn(
                            "h-4.5 w-4.5 shrink-0",
                            isMediatorLink && !isActive
                              ? "text-amber-care dark:text-amber-care-border"
                              : isActive
                                ? "text-sapphire dark:text-sapphire-border"
                                : "text-sapphire/85 dark:text-sapphire-border",
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 text-body leading-snug">
                          {link.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}

                <li>
                  <button
                    type="button"
                    aria-expanded={mobileMoreOpen}
                    aria-controls={mobileMorePanelId}
                    onClick={() =>
                      setOpenDrawerSection((prev) => (prev === "more" ? null : "more"))
                    }
                    className={cn(
                      "flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-body font-semibold",
                      DRAWER_ROW_MOTION,
                      DRAWER_FOCUS,
                      mobileMoreOpen || isAnyMobileMoreActive
                        ? "text-sapphire dark:text-sapphire-border"
                        : "text-foreground hover:bg-sapphire-soft/40 dark:text-paper dark:hover:bg-white/[0.05]",
                    )}
                  >
                    <span className="min-w-0 flex-1 whitespace-nowrap">{chrome.moreToolsAndNews}</span>
                    <ChevronDownIcon
                      className={cn(
                        "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none dark:text-mist",
                        mobileMoreOpen && "rotate-180 text-sapphire dark:text-paper",
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id={mobileMorePanelId}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-(--dur-fast) ease-(--ease-out-calm) motion-reduce:transition-none",
                      mobileMoreOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden" inert={!mobileMoreOpen}>
                      <ul className="space-y-0.5 pb-2 pl-2">
                        {mobileMoreLinks.map((link) => {
                          const isActive = isActiveHref(link.href);
                          const NavIcon = NAV_LINK_ICONS[link.href];
                          return (
                            <li key={link.href}>
                              <Link
                                href={withLangPrefix(link.href, lang)}
                                aria-current={isActive ? "page" : undefined}
                                onClick={closeMobile}
                                className={cn(
                                  "flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 py-2 text-[0.9375rem]",
                                  DRAWER_ROW_MOTION,
                                  DRAWER_FOCUS,
                                  isActive
                                    ? "bg-sapphire-soft/75 font-semibold text-sapphire dark:bg-sapphire/25 dark:text-sapphire-border"
                                    : "font-medium text-foreground/90 hover:bg-sapphire-soft/40 dark:text-paper/90 dark:hover:bg-white/[0.05]",
                                )}
                              >
                                <NavIcon
                                  className="h-4 w-4 shrink-0 text-muted-foreground dark:text-mist"
                                  aria-hidden="true"
                                />
                                <span className="min-w-0 flex-1 leading-snug">{link.label}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </li>
              </ul>
            </nav>

            {/* Personal and settings cluster: Home + Account over Install + Accessibility */}
            <div
              style={{ "--i": 3 } as CSSProperties}
              className={cn(mobileOpen && "list-in", "space-y-2 md:hidden")}
            >
              <div className="flex flex-wrap gap-2">
                <Link
                  href={withLangPrefix("/", lang)}
                  aria-label={homeLabel}
                  aria-current={isHomeActive ? "page" : undefined}
                  onClick={closeMobile}
                  className={cn(
                    "flex min-h-11 flex-[1_1_7rem] items-center justify-center gap-2 rounded-(--radius-control) border px-3 py-1.5 text-[0.9375rem]",
                    DRAWER_ROW_MOTION,
                    DRAWER_FOCUS,
                    isHomeActive
                      ? "border-sapphire bg-sapphire-soft/90 font-semibold text-sapphire dark:border-sapphire-border dark:bg-sapphire/25 dark:text-sapphire-border"
                      : "border-border-control/75 bg-background font-semibold text-foreground hover:bg-sapphire-soft/40 dark:border-white/20 dark:bg-ink-900 dark:text-paper dark:hover:bg-white/[0.06]",
                  )}
                >
                  <HomeIcon
                    className={cn(
                      "h-4.5 w-4.5 shrink-0",
                      isHomeActive ? "text-sapphire dark:text-sapphire-border" : "text-muted-foreground dark:text-mist",
                    )}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap leading-snug">{chrome.homeShort}</span>
                </Link>

                <Link
                  href={withLangPrefix(portalLink.href, lang)}
                  onClick={closeMobile}
                  aria-current={isPortalActive ? "page" : undefined}
                  data-mobile-account-trigger=""
                  className={cn(
                    "flex min-h-11 flex-[1.45_1_11rem] items-center justify-center gap-2 rounded-(--radius-control) border px-3 py-1.5 text-[0.9375rem] font-semibold",
                    DRAWER_ROW_MOTION,
                    DRAWER_FOCUS,
                    isPortalActive
                      ? "border-wellness bg-wellness text-white dark:border-wellness-border dark:bg-wellness dark:text-white"
                      : "border-border-control/75 bg-background text-foreground hover:bg-wellness-soft/45 dark:border-white/20 dark:bg-ink-900 dark:text-paper dark:hover:bg-white/[0.06]",
                  )}
                >
                  <UserIcon
                    className={cn(
                      "h-4.5 w-4.5 shrink-0",
                      isPortalActive ? "text-white" : "text-wellness dark:text-wellness-border",
                    )}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap leading-snug">{portalLink.label}</span>
                </Link>
              </div>

              <div className="divide-y divide-border/75 border-y border-border/80 dark:divide-white/10 dark:border-white/10">
                <button
                  type="button"
                  disabled={!showInstallTrigger && pwa.isRefreshing}
                  onClick={() => {
                    closeMobile();
                    if (showInstallTrigger) {
                      void openPwaInstall();
                    } else {
                      void applyPwaUpdate();
                    }
                  }}
                  className={cn(
                    "flex min-h-11 w-full max-w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[0.9375rem] font-medium whitespace-nowrap text-foreground hover:bg-sapphire-soft/40 disabled:cursor-wait disabled:opacity-75 dark:text-paper dark:hover:bg-white/[0.06]",
                    DRAWER_ROW_MOTION,
                    DRAWER_FOCUS,
                  )}
                >
                  {showInstallTrigger ? (
                    <DownloadIcon className="h-4.5 w-4.5 shrink-0 text-muted-foreground dark:text-mist" aria-hidden="true" />
                  ) : (
                    <RefreshIcon className="h-4.5 w-4.5 shrink-0 text-muted-foreground dark:text-mist" aria-hidden="true" />
                  )}
                  <span className="leading-snug">{pwaTriggerLabel}</span>
                </button>

                <div>
                  <ComfortMenu
                    variant="drawer"
                    collapsible
                    open={openDrawerSection === "comfort"}
                    onOpenChange={(next) =>
                      setOpenDrawerSection((prev) => (next ? "comfort" : prev === "comfort" ? null : prev))
                    }
                    onDone={closeMobile}
                  />
                </div>
              </div>
            </div>

            {/* Feedback and report links directly above the sticky 112 bar */}
            <div
              style={{ "--i": 4 } as CSSProperties}
              className={cn(
                mobileOpen && "list-in",
                "mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-0 px-1 text-[0.875rem] text-muted-foreground dark:text-mist",
              )}
            >
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  openSiteFeedback();
                }}
                className={cn(
                  "-mx-1.5 inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-1.5 font-medium hover:text-foreground dark:hover:text-paper",
                  DRAWER_ROW_MOTION,
                  DRAWER_FOCUS,
                )}
              >
                {(feedbackTriggerCopy[lang] ?? feedbackTriggerCopy.ro).footerLink}
              </button>

              <Link
                href={withLangPrefix("/report-issue", lang)}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                    closeMobile();
                    return;
                  }
                  closeMobile();
                  if (openReportIssue()) {
                    event.preventDefault();
                  }
                }}
                className={cn(
                  "-mx-1.5 inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-1.5 font-medium hover:text-foreground dark:hover:text-paper",
                  DRAWER_ROW_MOTION,
                  DRAWER_FOCUS,
                )}
              >
                {(reportIssueTriggerCopy[lang] ?? reportIssueTriggerCopy.ro).trigger}
              </Link>
            </div>

            {/* 112 emergency row: last in the flow and stuck cleanly to the bottom edge */}
            <div
              style={{ "--i": 5 } as CSSProperties}
              className={cn(
                mobileOpen && "list-in",
                "sticky bottom-0 z-10 -mx-1 border-t border-border/80 bg-white/95 px-1 pt-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md dark:border-white/10 dark:bg-ink-950/95",
              )}
            >
              <div className="flex min-h-12 items-center justify-between gap-2.5">
                <p className="font-display text-[0.9375rem] font-semibold text-foreground dark:text-paper">
                  {chrome.emergencyQuestion}
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setOpenDrawerSection(null);
                    setMobileOpen(false);
                    setDialerOpen(true);
                  }}
                  className="shrink-0"
                >
                  <PhoneIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tHeader.call112}</span>
                </Button>
              </div>
            </div>
          </Container>
        </div>
        {/* Reading progress hairline anchored directly to the bottom edge of the header on long-read pages. */}
        <div className="header-read-progress" aria-hidden="true" />
      </header>

      {dialerOpen ? <EmergencyDialerGate open={dialerOpen} onOpenChange={setDialerOpen} /> : null}
    </>
  );
}
