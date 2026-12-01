import type { ReactNode } from 'react';

export type CaseConstraint = { no: string; title: string; detail: string };
export type CaseBoundaryCard = { tag: string; title: string; text: string; file?: string; focus?: boolean };
export type CaseFallback = { scene: string; action: string; status?: 'ok' | 'gap'; href: string; loc: string };
export type CaseSourceLink = { file: string; role: string; href: string };
export type CaseEvolution = { no: string; title: string; detail: string };

export function ConstraintsPanel({
  items,
  heading = '不可妥协的三条硬约束',
}: {
  items: CaseConstraint[];
  heading?: string;
}) {
  return (
    <aside className="case-constraints" aria-label={heading}>
      <p className="case-constraints__head">{heading}</p>
      <ol className="case-constraints__list">
        {items.map((c) => (
          <li key={c.no}>
            <span className="case-constraints__no">{c.no}</span>
            <div>
              <strong>{c.title}</strong>
              <p>{c.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export function BoundarySplit({
  items,
  heading = '核心边界 · 概率层 vs 确定性代码层',
  spacing = false,
}: {
  items: CaseBoundaryCard[];
  heading?: string;
  spacing?: boolean;
}) {
  return (
    <div className={spacing ? 'case-boundary-group' : undefined}>
      <h3 className="subhead">{heading}</h3>
      <div className="boundary">
        {items.map(({ tag, title, text, file, focus }) => (
          <article key={title} className={focus ? 'boundary__card boundary__card--focus' : 'boundary__card'}>
            <p className="boundary__tag">{tag}</p>
            <h4>{title}</h4>
            <p>{text}</p>
            {file && <p className="boundary__file" translate="no">{file}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}

export function FallbackList({
  items,
  title = 'Unhappy Path · 补充异常与兜底清单',
}: {
  items: CaseFallback[];
  title?: string;
}) {
  return (
    <div className="case-fallbacks-box">
      <p className="case-fallbacks__title">{title}</p>
      <ul className="case-fallbacks">
        {items.map((fb) => (
          <li key={fb.scene} className={fb.status === 'gap' ? 'case-fallback is-gap' : 'case-fallback'}>
            <div className="case-fallback__head">
              <strong>{fb.scene}</strong>
              <a href={fb.href} target="_blank" rel="noopener" translate="no">
                {fb.loc} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p>{fb.action}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SourceIndexList({ items }: { items: CaseSourceLink[] }) {
  return (
    <ul className="case-sources">
      {items.map((s) => (
        <li key={s.file}>
          <a href={s.href} target="_blank" rel="noopener" translate="no">
            {s.file} <span aria-hidden="true">↗</span>
          </a>
          <span>{s.role}</span>
        </li>
      ))}
    </ul>
  );
}

export function EvolutionList({ items }: { items: CaseEvolution[] }) {
  return (
    <ol className="case-evolution">
      {items.map((ev) => (
        <li key={ev.no}>
          <span className="case-evolution__no">{ev.no}</span>
          <div>
            <strong>{ev.title}</strong>
            <p>{ev.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CaseDrawer({
  summary,
  badge,
  children,
}: {
  summary: string;
  badge?: string;
  children: ReactNode;
}) {
  return (
    <details className="case-drawer">
      <summary>
        <span>{summary}</span>
        {badge && <small className="case-drawer__badge">{badge}</small>}
      </summary>
      <div className="case-drawer__body">{children}</div>
    </details>
  );
}
