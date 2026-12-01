// 二层内容。节点名、边、条件分叉、权限语义都对照过 self/public/knowledge-base 源码。
// 9 个视图节点合并展示 12 个真实图节点（02–03 / 05–06 / 08–09 各占一格）。

import type {
  CaseBoundaryCard,
  CaseConstraint,
  CaseEvolution,
  CaseFallback,
  CaseSourceLink,
} from '../components/CaseBlocks';
import { GH } from './home';

const RAG_BLOB = `${GH}/self/blob/main/public/knowledge-base/ai_rag_knowbase-master`;
export const RAG_ROOT = `${GH}/self/tree/main/public/knowledge-base`;

/* Step 01 · 硬约束 */
export const RAG_CONSTRAINTS: CaseConstraint[] = [
  {
    no: '01',
    title: '四维权限默认拒绝，无权切片绝不进 Prompt',
    detail: '仅放行 has_access() 通过的切片，缺失归属或无权限记录一律拦截。',
  },
  {
    no: '02',
    title: '权限短路禁止联网兜底',
    detail: '全部切片被拦时直接输出拒绝文案，不触发联网搜索，不留公网旁路。',
  },
  {
    no: '03',
    title: '拒绝文案不写语义缓存',
    detail: '仅缓存正常生成的回答，防止拒绝文案污染后续有权用户。',
  },
];

/* Step 02 · 双进程部署边界 + 概率层/确定性层切分 + 共用基础设施 */
export const RAG_PROCESS_BOUNDARY: CaseBoundaryCard[] = [
  {
    tag: 'PROCESS A · IMPORT',
    title: '文档导入图',
    text: '7 个节点，从 node_entry 起串到 node_import_milvus：PDF 转 Markdown、图片处理、文本切片、知识单元识别、BGE 向量化，最后写进 Milvus。',
    file: 'app/process/import_/agent/main_graph.py',
  },
  {
    tag: 'PROCESS B · QUERY',
    title: '在线问答图',
    text: '12 个节点，入口是 node_query_cache。命中缓存直接 END；未命中才走压缩、主体确认、鉴权、两路召回、融合、精排、四维权限过滤、生成、写缓存。SSE 流式返回。',
    file: 'app/process/query/agent/main_graph.py',
    focus: true,
  },
];

export const RAG_AI_BOUNDARY: CaseBoundaryCard[] = [
  {
    tag: 'PROBABILISTIC · LLM & RETRIEVAL',
    title: '交给模型的不确定性',
    text: '历史对话压缩、提问主体识别、HyDE 假想答案生成、BGE 向量召回与交叉编码器精排，以及基于放行切片的流式答案生成。',
    focus: false,
  },
  {
    tag: 'DETERMINISTIC · CODE GUARDRAILS',
    title: '锁死在确定性代码层的底线',
    text: '两级缓存命中即短路、主体不明前置早退、perm_engine 纯函数四维鉴权与默认拒绝、权限短路禁止联网兜底，以及拒绝文案禁止写缓存。',
    focus: true,
  },
];

export const BOUNDARY = {
  infra: ['Milvus / 向量', 'MongoDB / 文档与权限', 'Redis / 语义缓存', 'MinIO / 对象存储'],
};

/* Step 03 · 辅链路导入节点 */
export const IMPORT_STAGES = [
  ['01', '文档接入', 'node_entry'],
  ['02', 'PDF 转 Markdown', 'node_pdf_to_md'],
  ['03', '图片处理', 'node_md_img'],
  ['04', '文本切片', 'node_document_split'],
  ['05', '知识单元识别', 'node_item_name_recognition'],
  ['06', 'BGE 向量化', 'node_bge_embedding'],
  ['07', '写入 Milvus', 'node_import_milvus'],
] as const;

export const QUERY_FLOW = {
  note: '导入图（app/process/import_/agent/main_graph.py）与问答图独立部署，计算密集的文档处理不阻塞在线问答。联网检索（node_web_search_mcp）只在完全无召回且未被权限短路时兜底，不连 RRF。',
};

/* ------------------------------------------------------------ 工作台节点 */

export type SystemNode = {
  id: string;
  index: string;
  label: string;
  sub: string;
  title: string;
  description: string;
  decisions: string[];
  source: string;
  sourceLabel: string;
  x: number; y: number; w: number; h: number;
};

export type Connection = {
  id: string;
  d: string;
  nodes: string[];
  label?: string;
  labelX?: number;
  labelY?: number;
  labelAnchor?: 'start' | 'middle';
  terminal?: boolean;
};

export const SYSTEM_NODES: SystemNode[] = [
  {
    id: 'query_cache', index: '01', label: 'FAQ + SEMANTIC', sub: '两级缓存读取',
    title: '入口先查缓存，两级',
    description: '人工审核过的 FAQ 优先，语义缓存其次。命中任何一个都直接 END，后面的检索和模型一次都不跑。省的不是毫秒，是整套调用链的钱。',
    decisions: ['FAQ 优先于语义缓存', '缓存命中直接结束查询图', '命中即不进入历史压缩'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_query_cache.py`, sourceLabel: 'node_query_cache.py',
    x: 30, y: 50, w: 160, h: 80,
  },
  {
    id: 'context', index: '02–03', label: 'HISTORY + ITEM', sub: '历史压缩与主体确认',
    title: '判不出来就问回去，不猜',
    description: '缓存未命中后先把多轮对话压成一段，再确认问的是哪份文档。认不准就把问题抛回给用户，不往下走。猜错的代价是拿错文档编答案，比多问一句贵得多。',
    decisions: ['历史压缩先于主体确认', '主体不明直接前置早退', '中间状态沿 QueryGraphState 传递'],
    source: `${RAG_BLOB}/app/process/query/agent/main_graph.py`, sourceLabel: '查看前置节点顺序',
    x: 250, y: 50, w: 160, h: 80,
  },
  {
    id: 'access_control', index: '04', label: 'ACCESS CONTROL', sub: '前置访问控制',
    title: '先完成前置分流，再启动召回',
    description: '访问控制位于两路召回之前。需要前置澄清时直接转向回答输出；满足继续条件时，才同时启动普通向量与 HyDE 检索。',
    decisions: ['前置分流发生在检索之前', '澄清分支不启动并行召回', '继续分支同时启动两路检索'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_access_control.py`, sourceLabel: 'node_access_control.py',
    x: 470, y: 50, w: 160, h: 80,
  },
  {
    id: 'retrieve', index: '05–06', label: 'VECTOR + HyDE', sub: '两路并行向量召回',
    title: '两路召回不是冗余',
    description: '一路拿原问题去查，一路先让模型写个假想答案再拿它去查。两路错的方式不一样，RRF 按排名融合才比单路稳。Web 搜索不是第三条并行召回路。',
    decisions: ['两路检索共享前置访问边界', '两路结果使用独立状态字段', 'Web 搜索不属于并行召回'],
    source: `${RAG_BLOB}/app/process/query/agent/main_graph.py`, sourceLabel: '查看并行检索边',
    x: 690, y: 50, w: 160, h: 80,
  },
  {
    id: 'rank', index: '08–09', label: 'RRF + RERANK', sub: '融合与精排',
    title: '按名次融合，再交给交叉编码器',
    description: '两路召回分别 add_edge 到 node_rrf，按排名融合后严格进入 node_rerank。RRF 只按名次，两路分数量纲不同也不用归一化。',
    decisions: ['RRF 接收两路召回结果', '精排严格位于 RRF 之后', '相关性排序不替代权限过滤'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_rerank.py`, sourceLabel: 'node_rerank.py',
    x: 690, y: 240, w: 160, h: 90,
  },
  {
    id: 'perm_filter', index: '10', label: 'PERMISSION FILTER', sub: '四维权限过滤',
    title: '精排之后鉴权，无权内容不进入 Prompt',
    description: '四维（全局 / 部门 / 角色 / 个人）默认拒绝，只放行的切片进提示词。被拒的请求一律短路，不许走联网兜底，否则换个问法就能从公网拿到无权内容。',
    decisions: ['四维鉴权先于 Prompt 组装', '无权短路绝不进入联网兜底', '正常与短路分支共用回答出口'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_perm_filter.py`, sourceLabel: 'node_perm_filter.py',
    x: 470, y: 240, w: 160, h: 90,
  },
  {
    id: 'answer_output', index: '11', label: 'ANSWER OUTPUT', sub: '流式回答与引用',
    title: '生成与前置短路，共用回答出口',
    description: '正常链路在这里组装有权切片并生成回答；前置澄清和权限短路则复用已有答案。输出同时携带引用与拦截信息，SSE 流式返回。',
    decisions: ['已有答案跳过重复生成', '正常回答只使用有权切片', '引用与拦截信息随回答输出'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_answer_output.py`, sourceLabel: 'node_answer_output.py',
    x: 250, y: 240, w: 160, h: 90,
  },
  {
    id: 'save_cache', index: '12', label: 'SAVE CACHE', sub: '语义缓存写入',
    title: '只缓存生成成功的答案',
    description: '回答输出后进入语义缓存写入节点，再到 END。权限短路的拒绝文案不写进缓存：把「你无权查看」缓存成答案，下一个人问同一句话就会拿到它，而且再也纠不回来。',
    decisions: ['写缓存位于回答输出之后', '缓存命中不重复写入', '拒绝文案不写语义缓存'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_save_cache.py`, sourceLabel: 'node_save_cache.py',
    x: 30, y: 240, w: 160, h: 90,
  },
  {
    id: 'web_search', index: '07', label: 'WEB SEARCH MCP', sub: '完全无召回时联网',
    title: '联网是命中门后的兜底，不是并行捷径',
    description: '只有知识库向量路完全无召回、且没有权限短路时才进入 Web 搜索；完成后仍汇入统一的回答输出节点。它没有连到 RRF。',
    decisions: ['完全无召回才触发联网', '权限拒绝分支禁止联网', '联网结果仍进入统一回答出口'],
    source: `${RAG_BLOB}/app/process/query/agent/nodes/node_web_search_mcp.py`, sourceLabel: 'node_web_search_mcp.py',
    x: 470, y: 400, w: 160, h: 70,
  },
];

export const CONNECTIONS: Connection[] = [
  { id: 'cache-context', d: 'M190 90H250', nodes: ['query_cache', 'context'] },
  { id: 'context-access', d: 'M410 90H470', nodes: ['context', 'access_control'] },
  { id: 'access-retrieve', d: 'M630 90H690', nodes: ['access_control', 'retrieve'] },
  { id: 'retrieve-rank', d: 'M770 130V240', nodes: ['retrieve', 'rank'] },
  { id: 'rank-permission', d: 'M690 285H630', nodes: ['rank', 'perm_filter'] },
  { id: 'permission-answer', d: 'M470 285H410', nodes: ['perm_filter', 'answer_output'] },
  { id: 'answer-save', d: 'M250 285H190', nodes: ['answer_output', 'save_cache'] },
  { id: 'cache-end', d: 'M110 50V30', nodes: ['query_cache'], label: '缓存命中 · END', labelX: 125, labelY: 38, labelAnchor: 'start', terminal: true },
  { id: 'access-answer', d: 'M550 130V170H330V240', nodes: ['access_control', 'answer_output'], label: '主体不明 / 前置短路', labelX: 440, labelY: 158 },
  { id: 'permission-web', d: 'M550 330V400', nodes: ['perm_filter', 'web_search'], label: '完全无召回', labelX: 565, labelY: 370, labelAnchor: 'start' },
  { id: 'web-answer', d: 'M470 435H330V330', nodes: ['web_search', 'answer_output'] },
  { id: 'save-end', d: 'M110 330V370', nodes: ['save_cache'], label: 'END', labelX: 110, labelY: 390, terminal: true },
];

export const GUIDED_PATHS = [
  { id: 'retrieve', label: '检索', title: '双路召回，融合后精排' },
  { id: 'perm_filter', label: '权限', title: '无权内容，不进入 Prompt' },
  { id: 'answer_output', label: '回应', title: '回答与引用一起返回' },
];

/* ------------------------------------------------------------ 代码片段 */

export type Snippet = { label: string; code: string };

export const SNIPPETS: Record<string, Snippet> = {
  graph: {
    label: 'main_graph.py',
    code: `query_graph_builder.set_entry_point("node_query_cache")

# 缓存命中直接 END，检索和模型一次都不跑
def node_query_cache_after(state: QueryGraphState):
    if state.get("cache_hit"):
        return END
    return "node_history_compress"


def node_access_control_after(state: QueryGraphState):
    # 认不准问的是哪份文档，就把问题抛回去，不猜
    if state.get("answer"):
        return "node_answer_output"
    # web 不是第三条并行召回路，降级为命中门之后的兜底
    return "node_search_embedding", "node_search_embedding_hyde"


query_graph_builder.add_edge("node_search_embedding", "node_rrf")
query_graph_builder.add_edge("node_search_embedding_hyde", "node_rrf")
query_graph_builder.add_edge("node_rrf", "node_rerank")
query_graph_builder.add_edge("node_rerank", "node_perm_filter")`,
  },
  perm: {
    label: 'node_perm_filter.py',
    code: `# 位置：node_rerank 之后、node_answer_output 之前
# 1. 精排切片按四维判定拆成 allowed / denied
# 2. 仅放行切片保留进 reranked_docs，提示词只含有权内容
# 3. 拦截切片写 denied_knowledge_ids 供审计，绝不进提示词
# 4. 全部被拦时短路，跳过 LLM 生成与语义缓存写入

@node_log("node_perm_filter")
def node_perm_filter(state):
    docs = state.get("reranked_docs") or []
    if not docs:
        return state

    user_ctx = {
        "user_id": state.get("user_id", ""),
        "department_id": state.get("department_id", ""),
        "role_ids": state.get("roles", []),
    }

    # file_title 缺失视为数据缺陷：不判定、不进提示词、不计入 denied
    kb_docs, unattributed_docs = [], []
    for d in docs:
        (kb_docs if knowledge_id_of(d.get("file_title", ""))
         else unattributed_docs).append(d)

    if not kb_docs:
        state["reranked_docs"] = []
        return state

    # 无权限记录的知识单元：默认拒绝
    perms_by_kid = permission_repository.list_by_knowledge_ids(...)
    for d in kb_docs:
        (allowed_docs if has_access(user_ctx, perms_by_kid.get(kid))
         else denied_docs).append(d)`,
  },
  engine: {
    label: 'perm_engine.py',
    code: `def normalize_perms(source: dict | None) -> dict:
    """任意历史格式统一归一成四维形状。"""
    if any(k in source for k in _NEW_SHAPE_KEYS):
        return {
            "global": bool(source.get("global", False)),
            "department_ids": list(source.get("department_ids") or []),
            "role_ids": list(source.get("role_ids") or []),
            "user_ids": list(source.get("user_ids") or []),
        }
    # 略：allowed_roles 等旧格式的兼容分支
    return _empty_perms()


def has_access(user_ctx: dict | None, perms: dict | None) -> bool:
    """四维 OR：全局 / 个人 / 部门 / 角色，任一命中即放行；否则默认拒绝。"""
    p = normalize_perms(perms)
    if not user_ctx:
        return False
    if p["global"]:
        return True
    uid = user_ctx.get("user_id")
    if uid and uid in p["user_ids"]:
        return True
    dept = user_ctx.get("department_id")
    if dept and dept in p["department_ids"]:
        return True
    role_ids = user_ctx.get("role_ids") or []
    if role_ids and set(role_ids) & set(p["role_ids"]):
        return True
    return False`,
  },
};

/* Step 04 · 三个关键取舍 + 四条异常兜底 */
export const DECISIONS: Array<{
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
    tag: '权限门控 · perm_engine.py',
    title: '权限判定收敛成纯函数，并且卡在精排之后',
    chose: 'perm_engine.py 作为不依赖数据库的单一权威纯函数（输入 perms 与 user_ctx，输出布尔），配置接口、问答管线与后台任务一律复用；node_perm_filter 卡在 node_rerank 之后、node_answer_output 之前，仅放行切片进入提示词。',
    rejected: '在检索、接口与任务里各写一份权限过滤，或仅靠提示词约束模型不要回答无权内容。',
    cost: '无权切片也会先经历向量召回与交叉编码器精排，多花一次检索和精排算力。',
    fails: '语料本身不分级、权限只有单一维度，或无权切片占比极高导致精排白花明显时，需要前移过滤。',
  },
  {
    no: '02',
    tag: '兜底顺序 · main_graph.py',
    title: 'denied 分支绝不触发联网兜底',
    chose: 'node_perm_filter_after 先检查 state["answer"]：权限短路或前置早退已写答案就直接转向回答出口；只有既没有 rrf_chunks 也没有 reranked_docs 时，才进入 node_web_search_mcp。',
    rejected: '放行切片为空时统一降级联网搜索，或把联网结果直接并入 RRF 融合。',
    cost: '权限短路门与零召回兜底门强耦合，改动任意一处分支条件都要成对核对。',
    fails: '系统定位改成开放域助手、允许公网兜底回答任何受限主题时，这条安全边界不再成立。',
  },
  {
    no: '03',
    tag: '召回策略 · main_graph.py',
    title: '两路召回加 RRF，web 只做兜底',
    chose: 'node_search_embedding 与 node_search_embedding_hyde 分别连向 node_rrf 按排名融合，再交 node_rerank 精排；web 降级为命中门后的零召回兜底。',
    rejected: '单路向量检索，或把 web 搜索做成第三条并行召回路一起参与 RRF。',
    cost: '每次未命中缓存的查询多一次 HyDE 模型调用，且名次融合会丢弃原始打分里的置信度差异。',
    fails: '高频查询集中在精确型号、编码、人名等字面匹配时，HyDE 改写容易把原词弄丢。',
  },
];

export const RAG_FALLBACKS: CaseFallback[] = [
  {
    scene: '两级缓存命中',
    action: 'FAQ 优先于语义缓存，任一命中直接 END，跳过历史压缩、检索、鉴权与 LLM 生成。',
    status: 'ok',
    href: `${RAG_BLOB}/app/process/query/agent/nodes/node_query_cache.py`,
    loc: 'node_query_cache.py',
  },
  {
    scene: '提问主体不明',
    action: 'node_access_control 识别不到目标文档时前置早退，直接转向回答出口追问用户，不启动两路并行召回。',
    status: 'ok',
    href: `${RAG_BLOB}/app/process/query/agent/nodes/node_access_control.py`,
    loc: 'node_access_control.py',
  },
  {
    scene: '缺失归属切片（unattributed_docs）',
    action: 'file_title 缺失的切片视为数据缺陷，不判定权限、不进提示词，也不计入 denied_knowledge_ids；若全部无归属则直接清空 reranked_docs。',
    status: 'ok',
    href: `${RAG_BLOB}/app/process/query/agent/nodes/node_perm_filter.py`,
    loc: 'node_perm_filter.py',
  },
  {
    scene: '向量零召回且未被权限拦截',
    action: '仅在无 rrf_chunks、无 reranked_docs 且未触发权限短路时，降级调用 node_web_search_mcp 联网兜底并汇入统一出口。',
    status: 'ok',
    href: `${RAG_BLOB}/app/process/query/agent/nodes/node_web_search_mcp.py`,
    loc: 'node_web_search_mcp.py',
  },
];

/* Step 05 · 源码索引 + 未对齐局限 + 演进视角 */
export const RAG_SOURCE_INDEX: CaseSourceLink[] = [
  { file: 'app/process/query/agent/main_graph.py', role: '在线问答图与三处条件分叉', href: `${RAG_BLOB}/app/process/query/agent/main_graph.py` },
  { file: 'app/process/import_/agent/main_graph.py', role: '离线文档导入的七个节点', href: `${RAG_BLOB}/app/process/import_/agent/main_graph.py` },
  { file: 'app/process/query/agent/nodes/node_perm_filter.py', role: '四维权限过滤、审计与短路拦截', href: `${RAG_BLOB}/app/process/query/agent/nodes/node_perm_filter.py` },
  { file: 'app/infra/security/perm_engine.py', role: '无数据库依赖的四维权限纯函数', href: `${RAG_BLOB}/app/infra/security/perm_engine.py` },
  { file: 'architecture/model/backend.c4', role: '后端 C4 架构模型（含落后于代码的差异点）', href: `${GH}/self/blob/main/public/knowledge-base/architecture/model/backend.c4` },
];

export const KNOWN = [
  { title: 'C4 文档落后于实现', text: 'architecture/model/backend.c4 里还写着「并行三路召回」和「三路结果 RRF 融合」，当前源码是两路并行加 web 兜底。本页一切以 main_graph.py 为准。' },
  { title: '代码片段是压缩过的', text: '三个 Tab 按源码删了 import、日志与空行，节点名、顺序和判定条件保持一致，但不是逐字复制。要看原样请点上面的源码索引链接。' },
  { title: '没有性能数字', text: '检索命中率、引用正确率、端到端延迟都还没用固定评估集测过。所以这一页不写高并发，也不写准确率。' },
];

export const RAG_EVOLUTION: CaseEvolution[] = [
  {
    no: '01',
    title: '建固定评估集，并按需把权限过滤前移到检索层',
    detail: '先用固定问题集测出双路召回与精排基线；当语料放大、无权切片占比升高导致精排算力白花明显时，把四维权限下推到 Milvus 检索前过滤，保留 node_perm_filter 作最终兜底。',
  },
  {
    no: '02',
    title: '对齐 C4 架构文档，补齐精确词召回',
    detail: '修正 architecture/model/backend.c4 与 main_graph.py 的三路/两路差异；若高频查询转向型号、编码、人名等精确术语，在向量路旁补齐 BM25 关键词召回再进 RRF。',
  },
];
