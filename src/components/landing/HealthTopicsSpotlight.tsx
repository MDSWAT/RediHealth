"use client";

import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { litProgress, litTopicIndex } from "./health-topics-wheel-config";
import styles from "./HealthTopicsSpotlight.module.css";

export type SpotlightTopic = {
  slug: string;
  title: string;
  description: string;
  image: string;
  href: string;
  /** The wheel button's icon, rendered on the server. */
  icon: ReactNode;
};

type HealthTopicsSpotlightProps = {
  /** In wheel order (clockwise from the top), so an index here is a button on the ring. */
  topics: SpotlightTopic[];
  /** The topic wheel. Desktop only. */
  wheel: ReactNode;
  heading: ReactNode;
  /** Rendered under the heading: the photo grid below desktop, the link to every guide. */
  children: ReactNode;
};

/**
 * Desktop layout for the landing health topics. It fits one screen from about 650px of window
 * height: on screens under 820px tall the card turns sideways (photo left, text right) instead of
 * squashing its photo. The layout: the wheel on the left, and on the right one
 * topic card that follows the wheel or the chosen topic. Under the card every topic is listed by
 * name: pointing at a name, or focusing it, turns the wheel until that topic's button is the lit
 * one. Hovering or focusing anywhere inside the spotlight section pauses the wheel, and once a
 * topic is hovered or focused on either the wheel or list it stays selected after the pointer
 * leaves. Below desktop only the heading and `children` render.
 */
function getCssAnimations(element: Element | null | undefined): Animation[] {
  if (!element || typeof element.getAnimations !== "function") return [];
  return element.getAnimations().filter((anim) => "animationName" in anim);
}

export function HealthTopicsSpotlight({ topics, wheel, heading, children }: HealthTopicsSpotlightProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState(false);
  const heldRef = useRef(false);
  const [picked, setPicked] = useState<string | null>(null);
  const pickedRef = useRef<string | null>(null);

  const updateHeld = (next: boolean) => {
    heldRef.current = next;
    setHeld(next);
  };

  // Follow the ring's own animation clock when the user is not interacting, so the card and the
  // lit button never drift apart without causing re-renders while hovering or picking chips.
  useEffect(() => {
    const host = wheelRef.current;
    const ring = host?.querySelector<HTMLElement>("[data-wheel-ring]");
    if (!host || !ring || typeof ring.getAnimations !== "function") return;

    let timer: number | undefined;
    const read = () => {
      if (heldRef.current || pickedRef.current !== null) return;
      const progress = getCssAnimations(ring)[0]?.effect?.getComputedTiming().progress;
      if (typeof progress === "number") {
        const nextIndex = litTopicIndex(progress, topics.length);
        setLit((prev) => (prev === nextIndex ? prev : nextIndex));
      }
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = undefined;
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && timer === undefined) {
        read();
        timer = window.setInterval(read, 250);
      } else if (!entry.isIntersecting) {
        stop();
      }
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [topics.length]);

  // A topic chosen by hovering or focusing either a wheel button or a list link. It stays
  // selected after the pointer leaves. Choosing from the list turns the wheel's CSS animation
  // clocks (ring, faces, lit copies) together until that button reaches the highlight angle.
  const turnFrame = useRef<number | undefined>(undefined);
  useEffect(() => () => window.cancelAnimationFrame(turnFrame.current ?? 0), []);

  const selectTopic = (slug: string, turnWheel: boolean) => {
    if (pickedRef.current === slug) return;
    pickedRef.current = slug;
    setPicked(slug);
    window.cancelAnimationFrame(turnFrame.current ?? 0);
    const host = wheelRef.current;
    if (!host) return;
    for (const node of host.querySelectorAll<HTMLElement>("[data-topic]")) {
      node.toggleAttribute("data-picked", node.dataset.topic === slug);
    }
    if (!turnWheel) return;
    const index = topics.findIndex((topic) => topic.slug === slug);
    const ring = host.querySelector<HTMLElement>("[data-wheel-ring]");
    const ringClock = getCssAnimations(ring)[0];
    const turn = Number(ringClock?.effect?.getComputedTiming().duration);
    // No clock under reduced motion: the wheel stays still and only the lit button and card change.
    if (index < 0 || !ring || !ringClock || !Number.isFinite(turn) || turn <= 0) return;

    const now = ((Number(ringClock.currentTime) % turn) + turn) % turn;
    // The short way round, forwards or backwards.
    const delta = ((((litProgress(index, topics.length) * turn - now) % turn) + turn * 1.5) % turn) - turn / 2;
    const clocks = [ring, ...host.querySelectorAll<HTMLElement>("[data-wheel-clock]")]
      .flatMap((element) => getCssAnimations(element))
      // A clock may not run below zero; one whole turn later looks the same.
      .map((clock) => ({ clock, from: Number(clock.currentTime) + (delta < 0 ? turn : 0) }));
    const duration = 350 + 450 * (Math.abs(delta) / (turn / 2));
    let started: number | undefined;
    const step = (time: number) => {
      started ??= time;
      const t = Math.min((time - started) / duration, 1);
      const eased = 1 - (1 - t) ** 3;
      for (const { clock, from } of clocks) clock.currentTime = from + delta * eased;
      if (t < 1) turnFrame.current = window.requestAnimationFrame(step);
    };
    turnFrame.current = window.requestAnimationFrame(step);
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const staysInside = (event: FocusEvent<HTMLElement>) =>
    event.relatedTarget instanceof Node && Boolean(rootRef.current?.contains(event.relatedTarget));

  const selectFromWheelTarget = (target: EventTarget) => {
    const slug = (target as Element).closest?.("[data-topic]")?.getAttribute("data-topic");
    if (slug) selectTopic(slug, false);
  };

  const pickedIndex = picked === null ? -1 : topics.findIndex(({ slug }) => slug === picked);
  const active = pickedIndex >= 0 ? pickedIndex : lit;

  return (
    <div
      ref={rootRef}
      data-wheel-held={held ? "" : undefined}
      onPointerEnter={() => updateHeld(true)}
      onPointerLeave={() => updateHeld(false)}
      onFocus={() => updateHeld(true)}
      onBlur={(event) => {
        if (!staysInside(event)) updateHeld(false);
      }}
      className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-x-12 xl:gap-x-16"
    >
      <div
        ref={wheelRef}
        className="hidden lg:block"
        onPointerOver={(event) => selectFromWheelTarget(event.target)}
        onFocus={(event) => selectFromWheelTarget(event.target)}
      >
        {wheel}
      </div>

      <div className="min-w-0">
        {heading}

        <div className="mt-[clamp(1rem,3svh,2rem)] hidden lg:block">
        {/* Every card shares one grid cell, so the tallest sets the height and nothing jumps. */}
        <div className="relative grid">
          {topics.map(({ slug, title, description, image, href, icon }, index) => {
            const shown = index === active;
            return (
              <Link
                key={slug}
                href={href}
                inert={!shown}
                data-shown={shown}
                className={cn(
                  styles.card,
                  "press-row group col-start-1 row-start-1 flex flex-col [@media(max-height:820px)]:flex-row overflow-hidden rounded-(--radius-surface) border border-sand-line bg-card shadow-(--shadow-card-rest) transition-[opacity,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-out-calm) hover:border-rose-border hover:shadow-(--shadow-card-hover) active:shadow-(--shadow-card-rest) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none dark:border-white/10 dark:bg-ink-800 dark:hover:border-rose-border dark:focus-visible:ring-paper",
                  shown ? "z-10 opacity-100" : "z-0 pointer-events-none opacity-0",
                )}
              >
                <div className={cn(styles.photo, "relative h-[clamp(8rem,calc(100svh-43rem),17.5rem)] shrink-0 overflow-hidden bg-surface-subtle [@media(max-height:820px)]:h-auto [@media(max-height:820px)]:min-h-[clamp(9rem,calc(100svh-28rem),15rem)] [@media(max-height:820px)]:w-2/5")}>
                  <Image src={image} alt="" fill sizes="(min-width: 1024px) 40vw, 1px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 items-start gap-4 p-5 sm:p-6 [@media(max-height:820px)]:self-center [@media(max-height:820px)]:gap-3.5 [@media(max-height:820px)]:p-5">
                  <span
                    aria-hidden="true"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-rose-border/75 bg-rose-tint text-rose-ink [--wheel-face-bg:var(--color-rose-tint)] [&>svg]:h-5 [&>svg]:w-5"
                  >
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-balance text-title font-semibold leading-snug text-foreground transition-colors duration-(--dur-fast) group-hover:text-rose-ink dark:text-paper dark:group-hover:text-rose-ink">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-pretty text-body leading-relaxed text-muted-foreground dark:text-mist">{description}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Every topic as a tactile 2-column grid of clean interactive chips; active highlights in soft decoloured rose. */}
        <ul className="mt-[clamp(0.75rem,2svh,1.25rem)] grid grid-cols-2 gap-2">
          {topics.map(({ slug, title, href }, index) => {
            const current = index === active;
            return (
              <li key={slug} className="min-w-0">
                <Link
                  href={href}
                  onPointerEnter={() => selectTopic(slug, true)}
                  onFocus={() => selectTopic(slug, true)}
                  className={cn(
                    "press-row group flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-meta transition-colors duration-(--dur-fast) ease-(--ease-out-calm) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none dark:focus-visible:ring-paper",
                    current
                      ? "border-rose-border bg-rose-tint font-semibold text-rose-ink shadow-2xs"
                      : "border-border/85 bg-card/75 font-medium text-foreground hover:border-rose-border/80 hover:bg-card dark:border-white/10 dark:bg-ink-900/70 dark:text-paper dark:hover:border-rose-border/60",
                  )}
                >
                  <span className="min-w-0 leading-snug">{title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        </div>

        {children}
      </div>
    </div>
  );
}
