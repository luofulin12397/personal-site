import {
  BoundarySplit, CaseDrawer, ConstraintsPanel, EvolutionList, FallbackList,
  SourceIndexList,
} from '../components/CaseBlocks';
import CodePanel from '../components/CodePanel';
import { Footer, Masthead, SkipLink } from '../components/Shell';
import Workbench from '../components/Workbench';
import {
  BOUNDARY, DECISIONS, IMPORT_STAGES, KNOWN, QUERY_FLOW, RAG_AI_BOUNDARY,
  RAG_CONSTRAINTS, RAG_EVOLUTION, RAG_FALLBACKS, RAG_PROCESS_BOUNDARY, RAG_ROOT,
  RAG_SOURCE_INDEX,
} from '../data/rag';
import { PROJECTS_URL } from '../lib/site';

const NAV = [
  { label: '01 问题与约束', href: '#top' },
  { label: '02 全景与边界', href: '#boundary' },
  { label: '03 核心主链路', href: '#workbench' },
  { label: '04 取舍与兜底', href: '#thinking' },
  { label: '05 结果与演进', href: '#known' },
];

export default function Case() {
  return (
    <>
      <SkipLink />
      <Masthead items={NAV} branch="case" />
      <main id="main" className="wrap">
        {/* 01 定问题与硬约束 */}
        <header className="case-head" id="top">
          <div className="branch-badge">
            <span className="branch-badge__no">02</span>
            <span className="branch-badge__name">项目拆解 / PROJECT BREAKDOWN</span>
            <span className="branch-badge__hint">五步架构拆解 · RAG 知识库</span>
          </div>
          <p className="crumb">
            <a href={PROJECTS_URL}>← 返回项目拆解目录</a>
            <span className="crumb__sep" aria-hidden="true">/</span>
            <span>knowledge-base</span>
          </p>

          <div className="case-hero-grid">
            <div className="case-hero-main">
              <p className="kicker">01 / PROBLEM &amp; CONSTRAINTS</p>
              <h1 className="display">一次提问，<br /><span className="soft">要过几道门。</span></h1>
              <p className="section__intro">
                knowledge-base 是带四维权限的企业 RAG 知识库（143 个文件、12,172 行代码、23 条路由）。核心痛点不是召回不够多，而是怎样把无权切片挡在 Prompt 之外、又不被联网和缓存旁路。本页不写性能数字，因为尚未用固定评估集测过。
              </p>
              <div className="case-hero-actions">
                <a className="primary-action" href="#boundary">按五步看完整架构 <span className="arrow" aria-hidden="true">→</span></a>
                <a className="text-action" href={RAG_ROOT} target="_blank" rel="noopener">查看项目源码 <span aria-hidden="true">↗</span></a>
              </div>
            </div>

            <ConstraintsPanel items={RAG_CONSTRAINTS} />
          </div>
        </header>

        {/* 02 画全景与切边界 */}
        <section className="section" id="boundary" aria-labelledby="rag-boundary-title">
          <div className="section__head">
            <p className="kicker">02 / OVERVIEW &amp; BOUNDARY</p>
            <h2 id="rag-boundary-title">双进程边界，与不能越过的权限线</h2>
            <p className="section__intro">导入与问答拆成两张独立的 LangGraph 图，计算密集的文档处理与 I/O 敏感的在线问答分开部署；下方再切出概率层与确定性代码层的职责边界。</p>
          </div>

          <BoundarySplit items={RAG_PROCESS_BOUNDARY} heading="双进程部署边界 · 导入图与问答图分开部署" />
          <BoundarySplit items={RAG_AI_BOUNDARY} heading="核心边界 · 概率层 vs 确定性代码层" spacing />

          <div className="infra">
            <span className="infra__label">双进程共用基础设施（导入图 · 问答图独立部署）</span>
            <ul>{BOUNDARY.infra.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </section>

        {/* 03 跑一遍核心主链路 + 交互工作台 + 辅链路抽屉 */}
        <Workbench>
          <div id="pipelines">
            <CaseDrawer summary="展开离线链路：文档导入图（7 节点）" badge="Process A · 离线链路">
              <ol className="stages" style={{ marginBottom: 16 }} aria-label="文档导入的七个节点">
                {IMPORT_STAGES.map(([no, name, file]) => (
                  <li key={no}>
                    <span className="stages__no">{no}</span>
                    <b>{name}</b>
                    <small translate="no">{file}</small>
                  </li>
                ))}
              </ol>
              <p className="flow__note" style={{ marginTop: 0 }}>{QUERY_FLOW.note}</p>
            </CaseDrawer>
          </div>
        </Workbench>

        {/* 04 关键取舍与异常兜底 */}
        <section className="section" id="thinking" aria-labelledby="rag-thinking-title">
          <div className="section__head">
            <p className="kicker">04 / TRADEOFFS &amp; FALLBACKS</p>
            <h2 id="rag-thinking-title">三个关键取舍，与四条异常兜底</h2>
            <p className="section__intro">结构好抄，判断不好抄。下面三条是设计查询图时真正犹豫过的取舍，每条写清代价和失效条件；右侧对照四条异常分支的真实兜底顺序。</p>
          </div>

          <div className="rows">
            {DECISIONS.map((d) => (
              <article className="row" key={d.no}>
                <div>
                  <p className="row__no">{d.no}</p>
                  <p className="row__tag">{d.tag}</p>
                </div>
                <div>
                  <h3>{d.title}</h3>
                  <dl className="spec">
                    <div><dt>选了</dt><dd>{d.chose}</dd></div>
                    <div><dt>没选</dt><dd>{d.rejected}</dd></div>
                    <div><dt>代价</dt><dd>{d.cost}</dd></div>
                    <div><dt>失效</dt><dd>{d.fails}</dd></div>
                  </dl>
                </div>
              </article>
            ))}
          </div>

          <div className="case-subblock" id="code">
            <h3 className="subhead">源码核对与 Unhappy Path 兜底</h3>
            <div className="case-split-2">
              <CodePanel />
              <FallbackList items={RAG_FALLBACKS} />
            </div>
          </div>
        </section>

        {/* 05 结果、证据与演进视角 */}
        <section className="section" id="known" aria-labelledby="rag-known-title">
          <div className="section__head">
            <p className="kicker">05 / RESULTS &amp; EVOLUTION</p>
            <h2 id="rag-known-title">代码能证明什么，下一步往哪演进</h2>
            <p className="section__intro">不编造命中率和延迟数字；把能核对的源码范围、文档与实现的差异，以及进生产前先补的两件事放在一起收尾。</p>
          </div>

          <div className="case-split-2">
            <div className="case-col" id="evidence">
              <h3 className="subhead">未对齐边界与已知局限</h3>
              <ul className="case-fallbacks">
                {KNOWN.map((k) => (
                  <li className="case-fallback" key={k.title}>
                    <div className="case-fallback__head">
                      <strong>{k.title}</strong>
                    </div>
                    <p>{k.text}</p>
                  </li>
                ))}
              </ul>
              <h3 className="subhead" style={{ marginTop: 28 }}>核心源码索引</h3>
              <SourceIndexList items={RAG_SOURCE_INDEX} />
            </div>

            <div className="case-col">
              <h3 className="subhead">演进视角 · 进生产前先补什么</h3>
              <EvolutionList items={RAG_EVOLUTION} />
            </div>
          </div>
        </section>
      </main>
      <Footer left="罗富麟 · 02 项目拆解 / knowledge-base" back={{ label: '← 返回项目拆解目录', href: PROJECTS_URL }} />
    </>
  );
}
