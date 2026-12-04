/**
 * Shared picker styles for the diabetes, healthy-eating and breathing explainers.
 *
 * Choices are rows on the parent surface, separated by hairlines: no bordered
 * boxes inside a card. The selected row is marked by a filled radio dot or a
 * ticked box, never by a heavier border. Hover and press feedback is colour only.
 */

const FEEDBACK =
  "transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** List of rows. Two columns from `sm` keeps long lists short; a top hairline closes the set. */
export const ROW_LIST_CLASS = "grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-8";
/** Same list, always one column (narrow side panels). */
export const ROW_LIST_SINGLE_CLASS = "grid grid-cols-1 border-t border-border";

/** One choice row. */
export const ROW_CLASS = `group flex min-h-[48px] w-full items-center gap-3 border-b border-border py-2.5 text-left ${FEEDBACK} has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2`;

/** Radio dot: a ring when not chosen, a thick ring (reads as a filled dot) when chosen. */
export function radioDotClass(selected: boolean): string {
  return `h-4 w-4 shrink-0 rounded-xs border-solid transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] ${
    selected ? "border-[5px] border-rose-ink" : "border-[1.5px] border-muted-foreground/60 group-hover:border-rose-mid"
  }`;
}

/** Tick box for multi-select rows; the tick icon sits inside it. */
export function tickBoxClass(selected: boolean): string {
  return `flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] ${
    selected ? "border-rose-ink bg-rose-ink text-white" : "border-muted-foreground/60 bg-card group-hover:border-rose-mid"
  }`;
}

/**
 * Section tabs: rounded bordered buttons on phones (wrapping cleanly without floating
 * mid-row underlines) and a single-row hairline underline band from `sm` up.
 */
export const TAB_LIST_CLASS =
  "flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-6 sm:overflow-x-auto sm:border-b sm:border-border sm:[scrollbar-width:none] sm:[&::-webkit-scrollbar]:hidden";

export function tabClass(selected: boolean): string {
  return `inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-semibold ${FEEDBACK} focus-visible:ring-inset focus-visible:ring-offset-0 sm:-mb-px sm:rounded-none sm:border-0 sm:border-b-2 sm:bg-transparent sm:px-0 sm:pb-2.5 sm:pt-2 ${
    selected
      ? "border-rose-ink bg-rose-tint text-rose-ink sm:border-rose-mid sm:bg-transparent"
      : "border-border-control bg-card text-foreground/85 hover:border-foreground/35 hover:text-foreground sm:border-transparent sm:bg-transparent sm:text-muted-foreground sm:hover:text-foreground"
  }`;
}

/**
 * Arrow keys on a tab: choose the next or previous tab and move the focus to it.
 * The tabs are found next to the pressed one, so no refs are needed.
 */
export function handleTabKey<T extends string>(
  event: { key: string; preventDefault: () => void; currentTarget: HTMLElement },
  tabs: readonly T[],
  active: T,
  select: (tab: T) => void,
) {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  const nextIndex = (tabs.indexOf(active) + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
  select(tabs[nextIndex]);
  const siblings = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]');
  siblings?.[nextIndex]?.focus();
}

/** Shared outer surface for a hub (tabs + panel in one card). */
export const HUB_CARD_CLASS = "rounded-xl border border-border bg-card p-5 sm:p-7 lg:p-8";

/**
 * Step picker: one surface of numbered cells split by hairlines (the 1px gaps show the
 * border colour, so any column count stays evenly ruled). One column on phones; pass
 * the `sm:grid-cols-N` count with the list class.
 */
export const STEP_LIST_CLASS = "grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border";

export function stepCellClass(current: boolean): string {
  return `group flex h-full min-h-[56px] w-full items-center gap-3 px-3.5 py-3 text-left ${FEEDBACK} focus-visible:ring-inset focus-visible:ring-offset-0 ${
    current ? "bg-rose-tint/70" : "bg-card hover:bg-surface-subtle/50"
  }`;
}

/** Step number in a stepper row: soft rosewood ink for the current step, quiet otherwise. */
export function stepNumberClass(current: boolean): string {
  return `flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold tabular-nums transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-calm)] ${
    current ? "bg-rose-ink text-white" : "bg-surface-subtle text-muted-foreground"
  }`;
}
