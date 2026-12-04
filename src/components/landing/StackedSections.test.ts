import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const readSrc = (relPath: string) => readFileSync(resolve(ROOT, relPath), "utf8");

describe("StackedSections flicker-free stacking cards", () => {
  const css = readSrc("src/components/landing/StackedSections.module.css");
  const tsx = readSrc("src/components/landing/StackedSections.tsx");

  it("uses explicit ascending z-index and GPU-promoted from/to keyframes without mid-scroll data-buried pauses", () => {
    expect(css).toContain("position: sticky");
    expect(css).toContain("timeline-scope: --stack-sheet-2");
    expect(css).toContain(".layer:nth-child(1) {\n  z-index: 1;");
    expect(css).toContain(".layer:nth-child(4) {\n  z-index: 4;");
    expect(css).toContain("backface-visibility: hidden;");
    expect(css).toContain("will-change: transform;");
    expect(css).toMatch(/@keyframes stack-recede[\s\S]*from\s*\{[\s\S]*translate3d\(0, 0, 0\) scale\(1\)[\s\S]*to\s*\{[\s\S]*translate3d\(0, 0, 0\) scale\(0\.96\)/);
    expect(css).not.toContain("data-buried");
    expect(css).not.toContain("animation-play-state: paused");
  });

  it("prevents mobile section overlap and desktop heading clipping while honoring motion and text-scale opt-outs", () => {
    expect(css).toContain(".layer:not(:last-child) {\n    padding-bottom: 1.5rem;");
    expect(css).toContain("@media (prefers-reduced-motion: reduce), print");
    expect(css).toContain(":global(html[data-calm-motion]) .layer");
    expect(css).toContain(':global(html[data-text-scale="xl"]) .layer');

    expect(tsx).toContain("querySelector<HTMLElement>(\".site-header\")");
    expect(tsx).toContain("resize.observe(headerEl)");
    expect(tsx).toContain("Math.min(0, fromBottom)");
    expect(tsx).toContain("Math.min(header, fromBottom)");
    expect(tsx).toContain("Math.round(top)");
    expect(tsx).not.toContain("data-buried");
  });
});
