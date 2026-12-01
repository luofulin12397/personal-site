import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BoundarySplit,
  CaseDrawer,
  ConstraintsPanel,
  EvolutionList,
  FallbackList,
  SourceIndexList,
} from './components/CaseBlocks';
import { Footer, Masthead, SkipLink } from './components/Shell';
import WrenWorkbench from './components/WrenWorkbench';
import {
  EXPANDED_SQL,
  INPUT_SQL,
  MANIFEST_DIFF,
  MODEL_REMOVED,
  PLAN_EXCERPT,
  TABLE_CHECK,
  WREN_AI_BOUNDARY,
  WREN_COMMIT,
  WREN_CONSTRAINTS,
  WREN_DECISIONS,
  WREN_EVOLUTION,
  WREN_FALLBACKS,
  WREN_RUNTIME_BOUNDARY,
  WREN_SOURCE,
  WREN_SOURCE_INDEX,
  WREN_STEPS,
} from './data/wren';
import { PROJECTS_URL, site } from './lib/site';
import './styles/tokens.css';
import './styles/shell.css';
import './styles/case.css';
import './styles/wren-workbench.css';
import './styles/wren.css';

const NAV = [
  { label: '01 问题与约束', href: '#top' },
  { label: '02 全景与边界', href: '#boundary' },
  { label: '03 核心主链路', href: '#workbench' },
  { label: '04 取舍与兜底', href: '#decisions' },
  { label: '05 结果与演进', href: '#limits' },
];

const STEP_SLUGS = ['dry-plan', 'dry-run', 'query'] as const;
const DEFAULT_STEP = 2;
const PLAN_HEAD = `${EXPANDED_SQL.split('\n').slice(0, 6).join('\n')}\n…`;

const LAB_SETUP = `git clone https://github.com/Canner/WrenAI.git ./WrenAI
git -C ./WrenAI checkout 48de0b6cbd02cbbe3753f29e37f4be24e8a9a7fd
python3 -m venv .venv && . .venv/bin/activate
pip install wrenai==0.18.0 wren-core-py==0.8.2 duckdb==1.5.0
python wren-orders.py ./orders-lab ./WrenAI`;

function readStepIndex() {
  const step = new URLSearchParams(window.location.search).get('step');
  const index = STEP_SLUGS.findIndex((slug) => slug === step);
  return index < 0 ? DEFAULT_STEP : index;
}

function CodeKeyboard() {
  useEffect(() => {
    function syncCodeFocus() {
      document.querySelectorAll<HTMLPreElement>('.wren-code pre').forEach((pre) => {
        if (!pre.getAttribute('aria-label')) {
          const cap = pre.closest('figure')?.querySelector('figcaption')?.textContent?.trim();
          pre.setAttribute('aria-label', cap || '代码或命令输出');
        }
        const scrollable = pre.scrollWidth > pre.clientWidth + 1 || pre.scrollHeight > pre.clientHeight + 1;
        if (scrollable) pre.setAttribute('tabindex', '0');
        else if (!pre.hasAttribute('data-keep-tabindex')) pre.removeAttribute('tabindex');
      });
    }

    syncCodeFocus();
    window.addEventListener('resize', syncCodeFocus);
    document.addEventListener('toggle', syncCodeFocus, true);
    return () => {
      window.removeEventListener('resize', syncCodeFocus);
      document.removeEventListener('toggle', syncCodeFocus, true);
    };
  }, []);
  return null;
}

function Experiment() {
  const [index, setIndex] = useState(readStepIndex);
  const step = WREN_STEPS[index];
  const folded = step.command === 'dry-plan';

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('step') || window.location.hash) return;
    document.getElementById('experiment')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);

  function choose(next: number) {
    setIndex(next);
    const url = new URL(window.location.href);
    url.searchParams.set('step', STEP_SLUGS[next]);
    url.hash = 'experiment';
    window.history.replaceState(window.history.state, '', url);
  }

  return (
    <div className="wren-experiment" id="experiment" aria-labelledby="experiment-title">
      <div className="wren-experiment__bar">
        <div>
          <h3 className="subhead" id="experiment-title">命令对照 · 同一句逻辑 SQL 的三层输出</h3>
          <p className="wren-muted">切换查看本地规划、连接器空跑校验与只读执行各自返回的真实记录。</p>
        </div>
        <fieldset className="wren-switch">
          <legend className="sr-only">选择要查看的命令</legend>
          {WREN_STEPS.map(({ command, summary }, i) => (
            <label key={command}>
              <input type="radio" name="wren-step" checked={index === i} onChange={() => choose(i)} />
              <code>{command}</code>
              <span className="wren-switch__hint">{summary}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="wren-grid wren-result" aria-live="polite">
        <figure className={`wren-code${folded ? ' wren-code--wide' : ''}`}>
          <figcaption>
            <code>wren {step.command}</code> · 退出码 0
          </figcaption>
          {folded ? (
            <div className="wren-collapsed">
              <p>dry-plan 的完整 CTE 已在上方「03 / 核心主链路」的样本对照折叠区中保留；这里展示头部摘要，避免同页重复整段长 SQL。</p>
              <pre data-keep-tabindex tabIndex={0} aria-label="dry-plan 展开 SQL 摘要">
                <code>{PLAN_HEAD}</code>
              </pre>
              <a className="text-action" href="#path">跳到上方样本与完整 SQL 折叠区 <span aria-hidden="true">↑</span></a>
            </div>
          ) : (
            <pre data-keep-tabindex tabIndex={0} aria-label={`${step.command} 实测输出`}>
              <code>{step.output}</code>
            </pre>
          )}
        </figure>

        <div className="wren-proof-panel">
          <dl className="wren-notes">
            <div>
              <dt>这一条命令证明了什么</dt>
              <dd>{step.proves}</dd>
            </div>
            <div>
              <dt>它还不能证明什么</dt>
              <dd>{step.limits}</dd>
            </div>
          </dl>
          <p className="wren-links">
            <a className="text-action" href={WREN_SOURCE.cli} target="_blank" rel="noopener">核对 CLI 入口源码 ↗</a>
            <a className="text-action" href={WREN_SOURCE.duckdb} target="_blank" rel="noopener">核对 DuckDB 校验实现 ↗</a>
          </p>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SkipLink />
    <Masthead items={NAV} branch="case" />
    <main id="main" className="wrap wren-case">
      <CodeKeyboard />

      {/* 01 定问题与硬约束 */}
      <header className="case-head wren-head" id="top">
        <div className="branch-badge">
          <span className="branch-badge__no">02</span>
          <span className="branch-badge__name">项目拆解 / PROJECT BREAKDOWN</span>
          <span className="branch-badge__hint">源码学习 · 上游 Canner/WrenAI @ 48de0b6</span>
        </div>
        <p className="crumb">
          <a href={PROJECTS_URL}>← 返回项目拆解目录</a> <span aria-hidden="true">/</span> Canner/WrenAI @ 48de0b6
        </p>

        <div className="case-hero-grid">
          <div className="case-hero-main">
            <p className="kicker">01 / PROBLEM &amp; CONSTRAINTS</p>
            <h1 className="display">
              AI 会写 SQL，
              <br />
              <span className="soft">为什么还需要 WrenAI？</span>
            </h1>
            <p className="section__intro">
              固定上游提交 <code translate="no">48de0b6</code>，用本地 DuckDB 三笔合成订单（101 两单，202 一单）走完一次显式{' '}
              <code translate="no">--read-only</code> 查询与单变量删模型对照，拆清模型编译、策略门拦截与连接器执行的真实边界。
            </p>
            <div className="case-hero-actions">
              <a className="primary-action" href="#boundary">
                按五步看完整架构 <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a className="text-action" href={WREN_COMMIT} target="_blank" rel="noopener">
                固定版本源码 @ 48de0b6 <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <ConstraintsPanel items={WREN_CONSTRAINTS} />
        </div>
      </header>

      {/* 02 画全景与切边界 */}
      <section className="section" id="boundary" aria-labelledby="wren-boundary-title">
        <div className="section__head">
          <p className="kicker">02 / OVERVIEW &amp; BOUNDARY</p>
          <h2 id="wren-boundary-title">语义与运行期分层，与确定性引擎边界</h2>
          <p className="section__intro">
            先把离线语义资产与运行期连接、三类接入入口切开，再划清上层概率生成与下层确定性引擎代码的边界。
          </p>
        </div>

        <BoundarySplit items={WREN_RUNTIME_BOUNDARY} heading="语义层与运行期边界 · 离线资产与接入入口分开" />
        <BoundarySplit items={WREN_AI_BOUNDARY} heading="核心边界 · 概率层 vs 确定性代码层" spacing />

        <div className="infra">
          <span className="infra__label">同一语义核心的周边模块</span>
          <ul>
            <li>wren-core-py（Python PyO3 原生扩展）</li>
            <li>wren-core-wasm（浏览器端编译产物，本例未涉及）</li>
            <li>wren-context-loader（投影 Warble 上下文与血缘图，不执行查询）</li>
            <li>Skills &amp; Memory（上层 Agent 可选检索层）</li>
          </ul>
        </div>
      </section>

      {/* 03 跑一遍核心主链路 + 交互工作台 */}
      <WrenWorkbench>
        <div id="path" className="wren-anchor-target">
          <CaseDrawer
            summary="展开 3 笔合成订单样本与 SQL 展开前后对照"
            badge="输入 → 展开 SQL → DuckDB 结果"
          >
            <div className="wren-trace-grid">
              <div className="wren-sql-stack">
                <section className="wren-hero-sample" aria-labelledby="wren-sample-title">
                  <div className="map__meta">
                    <span>FIXTURE / 3 SYNTHETIC ORDERS</span>
                    <span>fixture.public.raw_orders</span>
                  </div>
                  <div className="wren-hero-sample__body">
                    <h3 id="wren-sample-title">实验基准：每位客户下了多少单？</h3>
                    <table className="wren-orders" aria-label="三条合成订单样本">
                      <thead>
                        <tr>
                          <th scope="col">订单 ID</th>
                          <th scope="col">客户 ID</th>
                          <th scope="col">金额</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>1</td><td>101</td><td>10</td></tr>
                        <tr><td>2</td><td>101</td><td>20</td></tr>
                        <tr><td>3</td><td>202</td><td>30</td></tr>
                      </tbody>
                    </table>
                    <p className="wren-sample-verdict">
                      <strong>预期聚合：101 两单，202 一单。</strong>
                    </p>
                    <p className="wren-sample-note">
                      查询只写逻辑模型 <code>FROM orders</code>，不出现物理表名 <code>fixture.public.raw_orders</code>。
                    </p>
                  </div>
                </section>

                <figure className="wren-code">
                  <figcaption>
                    <span>01 · 输入逻辑 SQL（引用模型 orders）</span>
                  </figcaption>
                  <pre data-keep-tabindex tabIndex={0} aria-label="输入逻辑 SQL：按客户分组并数行">
                    <code>{INPUT_SQL}</code>
                  </pre>
                </figure>

                <figure className="wren-code">
                  <figcaption>
                    <code>wren query --read-only</code> · DuckDB 实测返回（退出码 0）
                  </figcaption>
                  <pre data-keep-tabindex tabIndex={0} aria-label="wren query read-only 实测返回">
                    <code>{WREN_STEPS[2].output}</code>
                  </pre>
                </figure>
              </div>

              <div className="wren-sql-stack">
                <figure className="wren-code wren-code--wide wren-anchor-target" id="expanded-sql">
                  <figcaption className="wren-code__cap">
                    <span>02 · dry-plan 实测展开输出（物理表 CTE + 聚合）</span>
                    <a href={WREN_SOURCE.rewriter} target="_blank" rel="noopener">核对重写器 ↗</a>
                  </figcaption>
                  <pre data-keep-tabindex tabIndex={0} aria-label="实测规划输出：完整展开 SQL">
                    <code>{EXPANDED_SQL}</code>
                  </pre>
                </figure>

                <figure className="wren-code">
                  <figcaption className="wren-code__cap">
                    <code>core/wren/src/wren/engine.py · _plan()</code>
                    <a href={WREN_SOURCE.plan} target="_blank" rel="noopener">查看完整函数 ↗</a>
                  </figcaption>
                  <pre data-keep-tabindex tabIndex={0} aria-label="WrenEngine _plan 规划器源码摘录">
                    <code>{PLAN_EXCERPT}</code>
                  </pre>
                </figure>
              </div>
            </div>
          </CaseDrawer>
        </div>
      </WrenWorkbench>

      {/* 04 关键取舍与异常兜底 */}
      <section className="section" id="decisions" aria-labelledby="wren-decisions-title">
        <div className="section__head">
          <p className="kicker">04 / TRADEOFFS &amp; FALLBACKS</p>
          <h2 id="wren-decisions-title">四个关键取舍，与命令对照及兜底</h2>
          <p className="section__intro">
            沿着固定提交 <code translate="no">48de0b6</code> 挑出四条直接决定排障边界的工程取舍，再对照同一句 SQL 的三层命令输出与单变量删模型拦截。
          </p>
        </div>

        <div className="rows">
          {WREN_DECISIONS.map((item) => (
            <article className="row" key={item.no}>
              <div>
                <p className="row__no">{item.no}</p>
                <p className="row__tag">{item.tag}</p>
              </div>
              <div>
                <h3>{item.title}</h3>
                <dl className="spec">
                  <div><dt>选了</dt><dd>{item.chose}</dd></div>
                  <div><dt>没选</dt><dd>{item.rejected}</dd></div>
                  <div><dt>代价</dt><dd>{item.cost}</dd></div>
                  <div><dt>失效</dt><dd>{item.fails}</dd></div>
                </dl>
                <p className="wren-row-link">
                  <a className="text-action" href={item.href} target="_blank" rel="noopener">
                    核对源码：{item.loc} <span aria-hidden="true">↗</span>
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="case-subblock">
          <Experiment />
        </div>

        <div className="case-subblock wren-anchor-target" id="control">
          <h3 className="subhead">单变量失败对照与 Unhappy Path 兜底</h3>
          <div className="case-split-2">
            <div className="wren-control-outputs">
              <dl className="wren-control-pair" aria-label="单变量删模型失败对照">
                <div className="wren-control-card wren-control-card--blocked">
                  <dt>
                    <span className="wren-pill wren-pill--blocked">BLOCKED BEFORE DB</span>
                    移除 <code>orders</code> 模型后走 <code>--read-only</code>
                  </dt>
                  <dd>
                    保持 SQL、DuckDB 文件与 3 笔订单不变，仅在副本 <code>mdl-without-orders.json</code> 清空{' '}
                    <code>orders</code>：引擎在连库前直接返回 <code>MODEL_NOT_FOUND</code>（<code>phase=SQL_POLICY_CHECK</code>，退出码 1）；而绕过 Wren 直查同一物理表仍返回 3 行。
                  </dd>
                </div>
              </dl>

              <figure className="wren-code wren-code--wrap">
                <figcaption>单变量改动 · mdl-without-orders.json</figcaption>
                <pre data-keep-tabindex tabIndex={0} aria-label="模型清单单变量改动差异">
                  <code>{MANIFEST_DIFF}</code>
                </pre>
              </figure>

              <figure className="wren-code wren-code--wrap">
                <figcaption>经 Wren 只读入口报错 · phase=SQL_POLICY_CHECK</figcaption>
                <pre data-keep-tabindex tabIndex={0} aria-label="只读查询 MODEL_NOT_FOUND 报错输出">
                  <code>{MODEL_REMOVED}</code>
                </pre>
              </figure>

              <figure className="wren-code wren-code--wrap">
                <figcaption>绕过 Wren 直查 DuckDB 物理表对照</figcaption>
                <pre data-keep-tabindex tabIndex={0} aria-label="DuckDB 直接查询物理表输出">
                  <code>{TABLE_CHECK}</code>
                </pre>
              </figure>
            </div>

            <div className="case-col">
              <FallbackList items={WREN_FALLBACKS} />
            </div>
          </div>
        </div>
      </section>

      {/* 05 结果、证据与演进视角 */}
      <section className="section" id="limits" aria-labelledby="wren-limits-title">
        <div className="section__head">
          <p className="kicker">05 / RESULTS &amp; EVOLUTION</p>
          <h2 id="wren-limits-title">本地实测能证明什么，下一步往哪演进</h2>
          <p className="section__intro">
            区分本地实测证据、源码静态核对与未覆盖范围，不用最小合成实验暗示完整生产表现。
          </p>
        </div>

        <div className="case-split-2">
          <div className="case-col wren-anchor-target" id="evidence">
            <h3 className="subhead">已实测范围、未验证边界与核心源码</h3>
            <p className="case-closing__summary">
              本页实测仅覆盖本地 DuckDB 三笔合成订单的显式 <code translate="no">wren query --read-only</code>、
              <code translate="no">dry-plan</code>、<code translate="no">dry-run</code> 与单变量删模型对照（固定上游{' '}
              <code translate="no">48de0b6</code>，基于 59 条已核对源码记录）。<strong>未评测自然语言转 SQL 召回率，也未验证</strong>{' '}
              <code translate="no">governed stdio</code> 子进程回收、MCP、Agent Service 或远程数仓方言的运行期表现。
            </p>
            <SourceIndexList items={WREN_SOURCE_INDEX} />

            <CaseDrawer
              summary="展开本地 DuckDB 复现命令与对照脚本"
              badge="wren 0.18.0 · DuckDB 1.5.0"
            >
              <div className="wren-sql-stack">
                <div className="wren-lab-box__head">
                  <p className="wren-muted" style={{ marginTop: 0 }}>
                    在全新目录运行独立脚本，依次复现 <code>dry-plan</code>、<code>dry-run</code>、
                    <code>query --read-only</code> 与删模型 <code>MODEL_NOT_FOUND</code> 对照。
                  </p>
                  <a className="text-action" href={site('labs/wren-orders.py')} download>
                    下载 wren-orders.py ↓
                  </a>
                </div>

                <figure className="wren-code">
                  <figcaption>固定提交检出、依赖版本与执行命令</figcaption>
                  <pre data-keep-tabindex tabIndex={0} aria-label="固定版本检出与虚拟环境安装运行命令">
                    <code>{LAB_SETUP}</code>
                  </pre>
                </figure>

                <p className="wren-muted" style={{ marginTop: 0 }}>
                  预期依次输出：<code>wren context [0]</code>、<code>wren dry-plan [0]</code>、<code>wren dry-run [0]</code>、
                  <code>wren query [0]</code>，删模型对照 <code>wren query [1]</code>，以及末尾{' '}
                  <code>Control check: public.raw_orders still exists with 3 rows.</code>
                </p>
              </div>
            </CaseDrawer>
          </div>

          <div className="case-col">
            <h3 className="subhead">演进视角 · 生产落地前先补什么</h3>
            <EvolutionList items={WREN_EVOLUTION} />
          </div>
        </div>
      </section>
    </main>
    <Footer left="罗富麟 · 02 项目拆解 / WrenAI" back={{ label: '← 返回项目拆解目录', href: PROJECTS_URL }} />
  </StrictMode>,
);
