import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BoundarySplit, ConstraintsPanel, EvolutionList, FallbackList,
  SourceIndexList,
} from './components/CaseBlocks';
import { Footer, Masthead, SkipLink } from './components/Shell';
import RiskWorkbench from './components/RiskWorkbench';
import {
  RISK_COMMIT, RISK_CONSTRAINTS, RISK_EVIDENCE, RISK_EVOLUTION,
  RISK_FALLBACKS, RISK_LAYER_SPLIT, RISK_REPO, RISK_REUSE_BOUNDARY,
  RISK_SOURCE_INDEX, RISK_TRADEOFFS, VETO_EXCERPT,
} from './data/risk';
import { PROJECTS_URL } from './lib/site';
import './styles/tokens.css';
import './styles/shell.css';
import './styles/case.css';
import './styles/risk.css';

const NAV = [
  { label: '01 问题与约束', href: '#top' },
  { label: '02 全景与边界', href: '#boundary' },
  { label: '03 核心主链路', href: '#pipeline' },
  { label: '04 取舍与兜底', href: '#decision-code' },
  { label: '05 结果与演进', href: '#limits' },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SkipLink />
    <Masthead items={NAV} branch="case" />
    <main id="main" className="wrap">
      {/* 01 定问题与硬约束 */}
      <header className="case-head" id="top">
        <div className="branch-badge">
          <span className="branch-badge__no">02</span>
          <span className="branch-badge__name">项目拆解 / PROJECT BREAKDOWN</span>
          <span className="branch-badge__hint">五步架构拆解 · AI_RISK_HEALTH</span>
        </div>
        <p className="crumb"><a href={PROJECTS_URL}>← 返回项目拆解目录</a> <span aria-hidden="true">/</span> AI_RISK_HEALTH</p>

        <div className="case-hero-grid">
          <div className="case-hero-main">
            <p className="kicker">01 / PROBLEM &amp; CONSTRAINTS</p>
            <h1 className="display">医疗风控：<br /><span className="soft">模型打分，谁做决定？</span></h1>
            <p className="section__intro">
              把电商风控骨架搬到医疗四类场景（医保结算、处方审核、挂号、药品代购），共 92 个文件、25 维特征、19 条规则。一笔医保结算触发极高风险规则、XGBoost 却给低分时，系统听谁的？
            </p>
            <div className="case-hero-actions">
              <a className="primary-action" href="#boundary">按五步看完整架构 <span className="arrow" aria-hidden="true">→</span></a>
              <a className="text-action" href={RISK_REPO} target="_blank" rel="noopener">查看项目源码 <span aria-hidden="true">↗</span></a>
            </div>
          </div>

          <ConstraintsPanel items={RISK_CONSTRAINTS} />
        </div>
      </header>

      {/* 02 画全景与切边界 */}
      <section className="section" id="boundary" aria-labelledby="risk-boundary-title">
        <div className="section__head">
          <p className="kicker">02 / OVERVIEW &amp; BOUNDARY</p>
          <h2 id="risk-boundary-title">两条架构边界：换业务不重写骨架，底线锁死代码层</h2>
          <p className="section__intro">先切清风控骨架与医疗业务层的归属，再切清哪些不确定性交给模型、哪些底线锁死在确定性代码层。</p>
        </div>

        <BoundarySplit items={RISK_REUSE_BOUNDARY} heading="复用与重写边界 · 换业务不重写骨架" />
        <BoundarySplit items={RISK_LAYER_SPLIT} heading="核心边界 · 概率层 vs 确定性代码层" spacing />

        <p className="risk-source">
          <a className="text-action" href={RISK_EVIDENCE.boundary} target="_blank" rel="noopener">核对复用与重写范围 <span aria-hidden="true">↗</span></a>
        </p>
      </section>

      {/* 03 跑一遍核心主链路 + 交互工作台 */}
      <RiskWorkbench />

      {/* 04 关键取舍与异常兜底 */}
      <section className="section" id="decision-code" aria-labelledby="risk-code-title">
        <div className="section__head">
          <p className="kicker">04 / TRADEOFFS &amp; FALLBACKS</p>
          <h2 id="risk-code-title">三个关键取舍，与三条异常兜底</h2>
          <p className="section__intro">架构设计的专业度不在正常链路，而在「为什么选 A 不选 B」以及异常发生时的兜底顺序。</p>
        </div>

        <div className="rows">
          {RISK_TRADEOFFS.map((t) => (
            <article className="row" key={t.no}>
              <div>
                <p className="row__no">{t.no}</p>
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

        <div className="case-subblock">
          <h3 className="subhead">取舍 01 源码核对 · 融合之后执行硬否决</h3>
          <div className="case-split-2">
            <figure className="risk-excerpt">
              <figcaption>
                <code translate="no">app/engine/decision.py</code>
                <span>去掉注释与外层缩进，保留真实判定顺序。</span>
              </figcaption>
              <pre tabIndex={0} aria-label="双轨融合与硬否决 Python 源码"><code>{VETO_EXCERPT}</code></pre>
            </figure>
            <div className="case-col">
              <FallbackList items={RISK_FALLBACKS} />
              <p className="risk-source">
                <a className="text-action" href={RISK_EVIDENCE.veto} target="_blank" rel="noopener">核对完整决策函数中的融合与否决 <span aria-hidden="true">↗</span></a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 05 结果、证据与演进视角 */}
      <section className="section" id="limits" aria-labelledby="risk-limit-title">
        <div className="section__head">
          <p className="kicker">05 / RESULTS &amp; EVOLUTION</p>
          <h2 id="risk-limit-title">代码能证明什么，下一步往哪演进</h2>
          <p className="section__intro">不编造生产流量和准确率数字；把能核对的源码范围、已知边界和进生产前先补的两件事放在一起收尾。</p>
        </div>

        <div className="case-split-2">
          <div className="case-col">
            <h3 className="subhead">可核对事实与未验证边界</h3>
            <p className="case-closing__summary">
              固定提交 <code translate="no">{RISK_COMMIT}</code> 共 17,607 行代码与 40 个测试文件。本仓库是教学演示系统，<strong>没有真实医保生产流量、误拒率或漏判率基线</strong>，所有结论只代表源码与单测行为。
            </p>
            <SourceIndexList items={RISK_SOURCE_INDEX} />
          </div>

          <div className="case-col">
            <h3 className="subhead">演进视角 · 进生产前先补什么</h3>
            <EvolutionList items={RISK_EVOLUTION} />
          </div>
        </div>
      </section>
    </main>
    <Footer left="罗富麟 · 02 项目拆解 / AI_RISK_HEALTH" back={{ label: '← 返回项目拆解目录', href: PROJECTS_URL }} />
  </StrictMode>,
);
