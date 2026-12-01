import type { CaseBoundaryCard } from '../components/CaseBlocks';

export const RISK_REPO = 'https://github.com/luofulin12397/AI_RISK_HEALTH';
export const RISK_COMMIT = '9df57a1';
const SOURCE = `${RISK_REPO}/blob/9df57a1194b6461f7642a5102e5f198c0ce56dd2`;

export const RISK_NODES = [
  { id: 'request', title: '医保结算请求', tag: '校验与补全', row: 1, col: 2,
    detail: '先校验请求关联的业务实体，再补全订单、医疗机构和医生标识。这里用医保结算说明同一套引擎怎样处理一次风险检查。',
    href: `${SOURCE}/app/service/event.py#L43-L58` },
  { id: 'blacklist', title: '黑名单检查', tag: '入口拦截', row: 2, col: 2,
    detail: '检查用户、医保卡、身份证、医疗机构编码与执业证。命中直接返回；未命中才进入常规决策引擎。',
    href: `${SOURCE}/app/service/event.py#L100-L126` },
  { id: 'blocked', title: '直接拒绝', tag: '命中黑名单', row: 2, col: 3,
    detail: '入口直接构造拒绝响应，不走后面的事件、特征、评估或案件写入。它和引擎给出的「自动拒绝」不是同一条路径。',
    href: `${SOURCE}/app/service/event.py#L100-L150` },
  { id: 'features', title: '提取并保存特征', tag: '未命中黑名单', row: 3, col: 2,
    detail: '创建事件，计算特征并保存当时的快照，再进入规则匹配与模型评分。评估和快照属于同一次常规检查。',
    href: `${SOURCE}/app/engine/decision.py#L548-L584` },
  { id: 'rules', title: '规则打分', tag: '规则分与硬否决', row: 4, col: 1,
    detail: '规则分取命中项的最高分并加叠加分，最终封顶。命中极高风险规则产生硬否决信号，不能被模型低分抵消。',
    href: `${SOURCE}/app/engine/decision.py#L83-L105` },
  { id: 'model', title: 'XGBoost 评分', tag: '模型拒绝概率', row: 4, col: 3,
    detail: '模型未加载时只用规则分；已加载但推理失败时，目前返回零分并仍标为已加载。若没触发审核豁免或硬否决，零分仍可能参与融合并拉低结果。',
    href: `${SOURCE}/app/engine/ml_model.py#L126-L138` },
  { id: 'decision', title: '双轨决策', tag: '融合后执行硬否决', row: 5, col: 2,
    detail: '满足条件时，把模型概率变换成风险分，再与规则分加权。按事件类型阈值区分通过、标记、人工审核和拒绝。启用审核豁免且命中相关规则时不融合；命中硬否决则无论融合结果如何，都强制拒绝。',
    href: `${SOURCE}/app/engine/decision.py#L265-L339` },
  { id: 'persist', title: '保存评估与画像', tag: '常规检查统一提交', row: 6, col: 2,
    detail: '保存评估结果，按决策处理案件，更新用户画像，最后统一提交并返回。通过或标记不会创建案件。',
    href: `${SOURCE}/app/engine/decision.py#L570-L586` },
  { id: 'auto-reject', title: '自动拒绝', tag: '拒绝结果 / 不待审', row: 7, col: 1,
    detail: '引擎拒绝（含硬否决）在没有同业务单、同事件类型的未结案记录时创建已拒绝的案件，并记录系统审计，不进入待审队列。',
    href: `${SOURCE}/app/engine/decision.py#L382-L456` },
  { id: 'complete', title: '返回检查结果', tag: '通过或标记 / 不建案', row: 7, col: 2,
    detail: '通过或标记的常规检查仍保存评估，但不会建立案件；客户端直接收到检查结果。',
    href: `${SOURCE}/app/engine/decision.py#L382-L410` },
  { id: 'review', title: '人工审核', tag: '审核结果 / 待审核', row: 7, col: 3,
    detail: '若没有同一业务的未结案记录，人工审核决策创建待审核案件。后续审核受状态流转约束；案件更新、操作日志和拒绝时可选的加黑在同一事务提交。',
    href: `${SOURCE}/app/service/case.py#L332-L381`,
    related: `${SOURCE}/app/engine/decision.py#L382-L426` },
] as const;

/* Step 01 · 硬约束 */
export const RISK_CONSTRAINTS: Array<{ no: string; title: string; detail: string }> = [
  {
    no: '01',
    title: '黑名单入口即停',
    detail: '命中 5 类黑名单即直接拒绝返回，不进入后续事件、特征与评估链路。',
  },
  {
    no: '02',
    title: '极高风险硬否决不可抵消',
    detail: '硬否决在双轨融合之后强制生效，模型低分无法拉回，且不进人工待审。',
  },
  {
    no: '03',
    title: '同单不重案，审结与加黑同事务',
    detail: '同业务单同事件未结案时不重复建案，人工审结、日志与加黑原子提交。',
  },
];

/* Step 02 · 复用/重写边界 + 概率层/确定性层切分 */
export const RISK_REUSE_BOUNDARY: CaseBoundaryCard[] = [
  {
    tag: 'REUSE · 风控核心',
    title: '换业务不重写的核心骨架',
    text: '事件接收、特征快照、规则评分、XGBoost 双轨融合、硬否决与案件状态机全部与具体业务解耦，换场景直接复用同一套决策引擎与契约。',
  },
  {
    tag: 'REWRITE · 医疗业务层',
    title: '随业务替换的领域适配层',
    text: '医保结算、处方审核、挂号与药品代购四类场景的实体校验、25 维医疗特征与 19 条领域规则收敛在业务适配层，不改引擎主干。',
  },
];

export const RISK_LAYER_SPLIT: CaseBoundaryCard[] = [
  {
    tag: 'PROBABILISTIC · XGBOOST',
    title: '交给模型的不确定性',
    text: 'XGBoost 只负责输出样本的拒绝概率；在未命中审核豁免和硬否决且模型可用时，变换为风险分与规则分按配置权重加权融合。模型不直接决定最终动作。',
  },
  {
    tag: 'DETERMINISTIC · CODE GUARDRAILS',
    title: '锁死在确定性代码层的底线',
    text: '入口黑名单短路拦截、场景阈值映射与审核豁免开关、融合后的极高风险硬否决，以及案件去重创建与审结/加黑同事务落库，全部由确定性代码强制执行。',
    focus: true,
  },
];

/* Step 04 · 关键取舍 + 异常兜底 */
export const RISK_TRADEOFFS: Array<{
  no: string;
  tag: string;
  title: string;
  chose: string;
  rejected: string;
  cost: string;
  fails: string;
}> = [
  {
    no: '01',
    tag: '决策顺序 · decision.py',
    title: '一票否决放在融合之后，而不是调高规则权重',
    chose: '先按权重融合规则分与模型分、映射场景阈值，最后单独执行 has_veto 硬否决，强制输出「拒绝 / 极高」。',
    rejected: '把高危规则分数调大，再和模型分加权平均。',
    cost: '配置错的高危规则也会强制拒绝，低模型分无法纠偏，且自动拒绝案件不进人工待审队列。',
    fails: '某条规则的证据只够提示风险、不够直接一票否决时，应改为人工复核而非设成硬否决。',
  },
  {
    no: '02',
    tag: '入口短路 · event.py',
    title: '黑名单命中在入口直接返回，不写入事件与特征库',
    chose: '在入口校验后立刻查 5 类黑名单，命中直接构造拒绝响应返回，跳过事件、特征、评估和建案写入。',
    rejected: '所有请求先落事件和特征表，再在决策引擎里统一判黑名单。',
    cost: '黑名单拦截不会留下常规评估快照，与引擎侧「自动拒绝」分属两条路径。',
    fails: '需要把黑名单命中样本放进常规特征回放或统一评估报表时，需额外补入口审计日志。',
  },
  {
    no: '03',
    tag: '建案与写边界 · case.py',
    title: '同业务单未结案时不重复建案，审结与加黑同事务提交',
    chose: '建案前查同业务单、同事件类型是否已有未结案记录；人工审结、操作日志与拒绝后的可选加黑放在同一数据库事务提交。',
    rejected: '每次触发审核都新建一条案件，或审结后异步写加黑与操作日志。',
    cost: '重试或重复提交会复用旧案，不会为同一笔单据生成多条独立待审记录。',
    fails: '同一笔业务单需要按不同风险维度拆给多人并行审核时，单案去重模型会挡住流程。',
  },
];

export const RISK_FALLBACKS: Array<{
  scene: string;
  action: string;
  status: 'ok' | 'gap';
  href: string;
  loc: string;
}> = [
  {
    scene: '命中审核豁免规则',
    action: '关闭模型融合，直接按规则结果判定，防止低模型分拉偏高危规则。',
    status: 'ok',
    href: `${SOURCE}/app/engine/decision.py#L265-L339`,
    loc: 'decision.py#L265-L339',
  },
  {
    scene: '模型未加载',
    action: '自动降级为纯规则分，主链路正常完成决策。',
    status: 'ok',
    href: `${SOURCE}/app/engine/ml_model.py#L126-L138`,
    loc: 'ml_model.py#L126-L138',
  },
  {
    scene: '模型已加载但推理报错（已知缺口）',
    action: '当前实现返回零概率且仍标记已加载；若满足融合条件，零分可能拉低融合结果，需在演进阶段收口。',
    status: 'gap',
    href: `${SOURCE}/app/engine/ml_model.py#L126-L138`,
    loc: 'ml_model.py#L126-L138',
  },
];

/* Step 05 · 源码证据索引 + 演进视角 */
export const RISK_EVIDENCE = {
  veto: `${SOURCE}/app/engine/decision.py#L294-L337`,
  modelFailure: `${SOURCE}/app/engine/ml_model.py#L126-L138`,
  boundary: `${SOURCE}/README.md#1-项目简介`,
};

export const RISK_SOURCE_INDEX: Array<{ file: string; role: string; href: string }> = [
  { file: 'app/service/event.py', role: '入口实体校验与 5 类黑名单短路拦截', href: `${SOURCE}/app/service/event.py#L43-L150` },
  { file: 'app/engine/decision.py', role: '特征快照、双轨融合、硬否决与去重建案', href: `${SOURCE}/app/engine/decision.py#L265-L456` },
  { file: 'app/engine/ml_model.py', role: 'XGBoost 推理入口与当前报错降级分支', href: `${SOURCE}/app/engine/ml_model.py#L126-L138` },
  { file: 'app/service/case.py', role: '人工审结状态流转与同事务加黑提交', href: `${SOURCE}/app/service/case.py#L332-L381` },
];

export const RISK_EVOLUTION: Array<{ no: string; title: string; detail: string }> = [
  {
    no: '01',
    title: '进生产前先收口推理报错降级',
    detail: '把推理报错与模型未加载统一为显式不可用标志，异常时回退纯规则分，不再用零概率拉低融合结果。',
  },
  {
    no: '02',
    title: '上线前补真实样本回放与阈值校准',
    detail: '拿到真实医保标注样本后，先用影子模式回放校准各事件类型的融合权重与阈值，再决定哪些规则保留硬否决、哪些降为人工复核。',
  },
];

export const VETO_EXCERPT = `if ml_fused:
    final_score = int(round(
        settings.ML_WEIGHT_RULE * rule_score
        + settings.ML_WEIGHT_XGB * ml_score_100
    ))
    final_score = max(0, min(100, final_score))
else:
    final_score = rule_score

risk_level = _score_to_level(final_score, event_type)
decision = _score_to_decision(final_score, event_type)

if has_veto:
    decision = "拒绝"
    risk_level = "极高"
    final_score = max(final_score, settings.RISK_VETO_MIN_SCORE)`;
