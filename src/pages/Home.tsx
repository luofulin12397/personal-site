import { useRef } from 'react';
import Terminal, { type TerminalHandle } from '../components/Terminal';
import { Footer, Masthead, SkipLink } from '../components/Shell';
import {
  ABOUT, CASE_PROJECTS, CRAFT, FACTS, GH, HERO, OTHER_PROJECTS, SECTIONS,
  TERMINAL_QUICK_CMDS, TRADEOFFS, type Project,
} from '../data/home';
import { ARTICLES, LEARNING_RESOURCES, QUEUE, charCount, readingMinutes } from '../data/writing';
import { PROJECTS_URL, WRITING_URL, articleUrl } from '../lib/site';

const NAV = [
  { label: '关于我', href: '#about' },
  { label: '项目', href: '#work' },
  { label: '在写', href: '#notes' },
  { label: '终端', href: '#terminal' },
  { label: '取舍', href: '#tradeoffs' },
  { label: '这一页', href: '#craft' },
];

const UPSTREAM_CASE_COUNT = CASE_PROJECTS.filter((p) => Boolean(p.tag)).length;
const SELF_CASE_COUNT = CASE_PROJECTS.length - UPSTREAM_CASE_COUNT;

function ProjectRow({ p, compact = false }: { p: Project; compact?: boolean }) {
  return (
    <li className={compact ? 'proj__item proj__item--compact' : 'proj__item'}>
      <div className="proj__side">
        <a className="proj__name" href={p.href} target="_blank" rel="noopener">
          <span translate="no">{p.name}</span><span className="arrow" aria-hidden="true">↗</span>
        </a>
        {p.tag && <p className="proj__tag">{p.tag}</p>}
        <p className="proj__lang" translate="no">{p.lang}</p>
        {p.path && <p className="proj__path" translate="no">{p.path}</p>}
      </div>
      <div className="proj__body">
        <p className="proj__desc">{p.desc}</p>
        <p className="proj__facts">{p.facts}</p>
        {p.caseHref && (
          <a className="proj__case" href={p.caseHref}>
            <span className="proj__case-tag">02 拆解</span>
            <span>{p.caseLabel ?? '看边界、决定与源码'}</span>
            <span className="arrow" aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </li>
  );
}

export default function Home() {
  const termRef = useRef<TerminalHandle>(null);

  return (
    <>
      <SkipLink />
      <Masthead items={NAV} branch="home" />
      <main id="main" className="wrap">
        {/* 首屏：左侧名字、命题、站点数字；右侧简介、唯一主 CTA、三分区索引。 */}
        <section className="hero" id="top">
          <div className="hero__intro">
            <div className="hero__lead">
              <p className="eyebrow">
                <span>{HERO.eyebrow[0]}</span>
                <span className="x" aria-hidden="true">{HERO.eyebrow[1]}</span>
                <span>{HERO.eyebrow[2]}</span>
              </p>
              <h1 className="display hero__title">
                {HERO.title[0]}<br /><span className="soft">{HERO.title[1]}</span>
              </h1>
              <p className="hero__meta">
                <a href={GH} target="_blank" rel="me noopener" translate="no">github.com/luofulin12397</a>
                <span className="sep" aria-hidden="true">/</span>
                <span>{HERO.meta}</span>
              </p>
              <dl className="facts hero__facts">
                {FACTS.map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
              </dl>
            </div>
            <div className="hero__aside">
              <p className="hero__lede">{HERO.lede}</p>
              <a className="primary-action hero__cta" href={PROJECTS_URL}>
                <span>{HERO.cta}</span><span className="arrow" aria-hidden="true">→</span>
              </a>
              <nav aria-label="三个分区">
                <ul className="hero__index">
                  {SECTIONS.map((s) => (
                    <li className="hero__index-item" key={s.no}>
                      <span className="hero__index-no">{s.no}</span>
                      <span className="hero__index-body">
                        <span className="hero__index-label">{s.label}</span>
                        <span className="hero__index-desc">{s.desc}</span>
                      </span>
                      <a className="hero__index-link" href={s.href}>
                        <span className="hero__index-link-text">{s.cta}</span>
                        <span className="arrow" aria-hidden="true">→</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </section>

        {/* 关于我 */}
        <section className="section" id="about">
          <div className="section__head">
            <p className="kicker">{ABOUT.kicker}</p>
            <h2>{ABOUT.title}</h2>
          </div>
          <div className="about__grid">
            <div className="about__paras">
              {ABOUT.paras.map((p) => <p key={p}>{p}</p>)}
            </div>
            <dl className="about__now">
              {ABOUT.now.map((n) => <div key={n.key}><dt>{n.key}</dt><dd>{n.val}</dd></div>)}
            </dl>
          </div>
        </section>

        {/* 我做的项目：三篇完整拆解在前，其余项目紧凑横行 */}
        <section className="section" id="work">
          <div className="section__head">
            <p className="kicker">WHAT I BUILD</p>
            <h2>我做的项目</h2>
            <p className="section__intro">六个公开仓库，三篇带完整拆解。WrenAI 是对上游 Canner/WrenAI 固定提交的源码学习，不算我的仓库；名字点进去是源码仓库，带拆解的项目另有一条从边界到源码的主线。</p>
          </div>

          <div className="proj__group">
            <h3 className="subhead">完整拆解 · {SELF_CASE_COUNT} 自建 + {UPSTREAM_CASE_COUNT} 源码学习</h3>
            <ul>
              {CASE_PROJECTS.map((p) => <ProjectRow key={p.name} p={p} />)}
            </ul>
          </div>

          <div className="proj__group">
            <h3 className="subhead">其余项目 · {OTHER_PROJECTS.length}</h3>
            <ul>
              {OTHER_PROJECTS.map((p) => <ProjectRow key={p.name} p={p} compact />)}
            </ul>
          </div>
        </section>

        {/* 在写与分享：A 骨架双栏横行，数据直接来自 writing.ts */}
        <section className="section" id="notes">
          <div className="section__head">
            <p className="kicker">WRITING &amp; NOTES</p>
            <h2>在写，也在分享</h2>
            <p className="section__intro">成篇的在<a href={WRITING_URL}>03 文章</a>里有全文；学习资源是已经能打开的东西；没成篇的只在这里留一句进度，不装作完成。</p>
          </div>

          <div className="notes__group">
            <h3 className="subhead">已成篇 · {ARTICLES.length}</h3>
            <ul className="log">
              {ARTICLES.map((a) => (
                <li className="log__item" key={a.slug}>
                  <div className="log__side">
                    <p className="log__kicker">{a.kicker}</p>
                    <p className="log__meta">{charCount(a)} 字 · 约 {readingMinutes(a)} 分钟</p>
                  </div>
                  <div className="log__main">
                    <a className="log__link" href={articleUrl(a.slug)}>
                      <strong>{a.title}</strong>
                      <span className="log__go">读全文 <span className="arrow" aria-hidden="true">→</span></span>
                    </a>
                    {a.takeaway && <p className="log__judge">{a.takeaway}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="notes__group">
            <h3 className="subhead">学习资源 · {LEARNING_RESOURCES.length}</h3>
            <ul className="log">
              {LEARNING_RESOURCES.map((r) => (
                <li className="log__item" key={r.title}>
                  <div className="log__side">
                    <p className="log__meta">{r.kind}</p>
                  </div>
                  <div className="log__main">
                    <a className="log__link" href={r.primary.href} target="_blank" rel="noopener">
                      <strong>{r.title}</strong>
                      <span className="log__go">{r.primary.label} <span className="arrow" aria-hidden="true">↗</span></span>
                    </a>
                    <p className="log__judge">{r.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="notes__group">
            <h3 className="subhead">排队中 · {QUEUE.length}</h3>
            <ul className="log">
              {QUEUE.map((q) => (
                <li className="log__item log__item--compact" key={q.title}>
                  <div className="log__side">
                    <p className="log__meta">排队中</p>
                  </div>
                  <div className="log__main">
                    <p className="log__queue-text"><strong>{q.title}</strong>：{q.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="log__more">
            <a className="text-action" href={WRITING_URL}>03 文章 · 目录与排队中 <span className="arrow" aria-hidden="true">→</span></a>
          </p>
        </section>

        {/* 真终端：B 骨架，左终端、右命令说明与快捷命令芯片 */}
        <section className="section" id="terminal">
          <div className="section__head">
            <p className="kicker">LIVE COMMANDS</p>
            <h2>会跑的命令行</h2>
          </div>
          <div className="term-section">
            <Terminal ref={termRef} />
            <div className="term-section__aside">
              <p className="term-section__label" translate="no">INTERACTIVE SHELL</p>
              <p className="term-section__claim">不光能看，命令直接能跑。</p>
              <p className="term-section__note">
                这个终端接的是真实命令解析器：能敲 <code translate="no">help</code>、<code translate="no">explain perm</code>、<code translate="no">open case</code>，↑↓ 翻历史，输入后按 Tab 补全。
              </p>
              <div className="term-quick" role="group" aria-label="快捷命令">
                <p className="term-quick__label">点一下直接执行</p>
                <div className="term-quick__list">
                  {TERMINAL_QUICK_CMDS.map((item) => (
                    <button
                      key={item.cmd}
                      type="button"
                      className="term-chip"
                      onPointerDown={() => termRef.current?.armLive()}
                      onClick={() => termRef.current?.run(item.cmd)}
                    >
                      <code translate="no">{item.cmd}</code>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 四个取舍 */}
        <section className="section" id="tradeoffs">
          <div className="section__head">
            <p className="kicker">TRADEOFFS</p>
            <h2>四个取舍</h2>
            <p className="section__intro">都来自上面那几个仓库，改动前后的代码都还在。这里只写判断：为什么这么选、什么时候会失效。结构和代码片段放在<a href={PROJECTS_URL}>02 项目拆解</a>里。</p>
          </div>
          <div className="rows">
            {TRADEOFFS.map((t, i) => (
              <article className="row" key={t.title}>
                <div>
                  <p className="row__no">0{i + 1}</p>
                  <p className="row__tag">{t.tag}</p>
                </div>
                <div>
                  <h3>{t.title}</h3>
                  <dl className="spec">
                    <div><dt>选了</dt><dd>{t.chose}</dd></div>
                    <div><dt>没选</dt><dd>{t.rejected}</dd></div>
                    <div><dt>代价</dt><dd>{t.cost}</dd></div>
                    <div><dt>失效</dt><dd>{t.fails}</dd></div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 这一页本身 */}
        <section className="section" id="craft">
          <div className="section__head">
            <p className="kicker">HOW THIS PAGE IS BUILT</p>
            <h2>这一页本身</h2>
            <p className="section__intro">React + Vite，没有 CDN，没有外部组件库。三个分区共用一套组件与色板，源码在 <a href={GH + '/personal-site'} target="_blank" rel="noopener" translate="no">personal-site</a> 里可以逐行对。</p>
          </div>
          <ul className="craft">
            {CRAFT.map((c) => (
              <li className="craft__item" key={c.key}>
                <p className="craft__key">{c.key}</p>
                <p className="craft__val">{c.val}</p>
              </li>
            ))}
          </ul>
          <div className="craft__next">
            <a className="text-action" href={PROJECTS_URL}>继续看 02 项目拆解 <span className="arrow" aria-hidden="true">→</span></a>
            <a className="text-action" href={WRITING_URL}>或者看 03 文章与学习资源 <span className="arrow" aria-hidden="true">→</span></a>
          </div>
        </section>
      </main>
      <Footer left="罗富麟 · 后端 · 检索与异步系统" />
    </>
  );
}
