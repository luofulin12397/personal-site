/* 共享断点与滚动辅助：与 DESIGN.md 四档断点（1100 / 980 / 760 / 480）保持单一来源。 */

export const MQ = {
  stacked: '(max-width: 980px)',
  compact: '(max-width: 760px)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
} as const;

export function prefersReducedMotion(): boolean {
  return window.matchMedia(MQ.reducedMotion).matches;
}

export function scrollIntoViewSmooth(el: Element | null, block: ScrollLogicalPosition = 'start'): void {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block,
  });
}

export function revealElementOnMobile(id: string, block: ScrollLogicalPosition = 'start'): void {
  if (!window.matchMedia(MQ.stacked).matches) return;
  window.requestAnimationFrame(() => scrollIntoViewSmooth(document.getElementById(id), block));
}
