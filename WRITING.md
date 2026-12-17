# 写作规范与模板

本仓库定位为**面向中高级工程师的精炼技术拆解笔记**（跳过基础概念科普与使用手册级参数，直奔选型动机、核心结构、架构权衡与工程约束），参考标杆为 `posts/agent-runtime.html` 与 `posts/codex-agent-loop.html`。开新文章直接复制 `templates/post.html` 起步。

## 0. 标准写作流程（校对为必经环节）

每篇文章在交付或推送前，**必须**完整走完以下五步，不得跳过校对直接交付初稿：

1. **精读原文 + 背景归位 + 交叉校验**：
   - 核实原文的架构拆分、关键数据、测试口径与局限，不脑补原文未承诺的能力；
   - **原始背景归位**：理清作者在什么业务约束下撞上这个问题（离线训练 / 在线托管 / 内部排障 / 商业底座推广）、首要优化什么目标、隐含了哪些前提或厂商立场；
   - **社区反方校验**：检索高信噪比工程讨论（如 HN、生产复盘、深度精读），补足官方文章略过的真实踩坑或未量化缺口，在「延伸视角」中明确标明出处，绝不与原文事实混淆。
2. **按文体结构起草**：基于 `templates/post.html` 选择契合文章类型的骨架（见第 1 节），挑 2–3 种正文容器配合核心图示收口，避免跨模块重复。
3. **必经自检与校对（先改完再交付）**：
   - **背景、事实与口径**：原始需求、选型动机与适用前提是否点清；机制边界（如回调 vs 自动恢复）、实测 vs 官方估算、原文事实 vs 工程推论是否界线清晰；`<blockquote class="notes">` 中每条论点是否严格归属到对应超链接原出处；
   - **跨模块去重**：`<blockquote class="context">`、首段 `<p>`、`.metrics`、表格/卡片、SVG 图、折叠块、`.demo` 与 `.callout` 之间不重复复述同一信息；
   - **面向中高级工程师精简**：主动删掉入门科普与非核心配置琐事，不设死分钟上限，按原文信息密度自然延展（常规拆解多为 3–5 分钟，长系统论文可更长）；
   - **用词与数值统一**：清除生硬翻译词，全篇中英文术语与大小写保持一致；缩减率用 `A → B`、`1 / N` 或 `降低 XX%`；
   - **小节与标签合规**：每个 `<h2>` 与下文内容严格对应，正文内 `<script>` 不藏中文文案，`tags` 固定 2–3 个。
4. **构建与脚本门禁**：执行 `node build.mjs && node check.mjs`，确保全部校验通过。
5. **交付预览与复核**：给出渲染预览与校对修正摘要，用户确认后再 `git commit` 并推送 `main`。

## 1. 文体骨架与组件分工

全篇通常包含 **3–4 个 `<h2>`**，按原文类型选用对应骨架，不必硬套单一结构：

- **单系统工程拆解**：`背景` → `核心矛盾` → `常规方案瓶颈（可选）` → `核心架构拆解（1–2 个 H2）` → `边界与延伸`
- **实验结论 / 方法论**：`背景` → `核心发现 / 原则` → `阶段或策略拆分（1–2 个 H2）` → `边界与延伸`
- **跨系统 / 范式对比**：`背景` → `为什么选这条路线 & 时代放大效应（Why）` → `规模瓶颈` → `各自底座改造（How）` → `边界与延伸`

### 固定结构位 vs 正文展示容器

将「文章起承转合的固定位置」与「正文拆解区的展示容器」分开管理，避免组件计数打架：

1. **固定结构位**：
   - **文首背景**：`<blockquote class="context"><p><strong>背景</strong>：...</p></blockquote>`，1 句点透原始业务背景、宏观痛点与定位；紧接首段 `<p>` 切入具体工程矛盾，不重复背景块。
   - **核心架构 / 走势图**（推荐）：`<figure class="diagram-box"><svg class="diagram">...</svg><figcaption>...</figcaption></figure>`。配色仅用 `var(--ink)`、`var(--muted)`、`var(--line)`、`var(--wash)`、`var(--surface)`、`var(--accent)` 以适配深浅主题；跨系统对比时，**单张 SVG 只画一个具体系统的完整链路**，跨系统映射交给对照表，禁止混拼组件名。
   - **末尾收口（二选一，保持标题与内容对齐）**：
     - 若收益数据已写在正文拆解节，末节 `<h2>工程边界与局限</h2>` 只放 `<div class="callout">`（原文适用前提、数据口径与局限）；
     - 若末节同时承接实测收益与边界（如 `<h2>效果与边界</h2>`），先用简要正文 / `.metrics` 说明实测结果，再接 `<div class="callout">`，不要在「边界」标题下空挂多框或塞入方案细节。
   - **延伸视角（按需，宁缺毋滥）**：紧接 `.callout` 后使用更轻量的 `<blockquote class="notes">`，列 1–2 条经核实的社区复盘、反方启发或站内文章对照；外部链接与所归属观点必须严格一一对应。
   - **出处末行**：单源写 `原文链接（YYYY-MM）· <a href="...">Title</a>`；多源写 `原文链接 · <a href="...">A（YYYY-MM）</a> · <a href="...">B（YYYY-MM）</a>`。

2. **正文展示容器（每篇按信息类型挑 2–3 种，禁止相邻模块复述同一信息）**：
   - **关键数字**：`.metrics`（方向变化优先 `10,000 → ~100`，缩减用 `1 / 200` 或 `降低 99.5%`，禁用 `-200×` / `-90%`）
   - **最小接口 / 配置块**：`<pre><code>`（5–10 行真实接口、配置或状态流转片段，胜过百字抽象解释时优先使用）
   - **核心判断 / 金句**：`<blockquote>`（正文主题色左竖线，与文首 `.context`、文末 `.notes` 区分）
   - **多对象对比**：`<table>` 或 `<ul>`；**两阶段 / 双方案对比**：`.cards`
   - **次要延伸细节**：`<details class="fold">`（放在所属小节内，不堆到末尾）
   - **交互演示（可选）**：`.demo`（仅在交互确实有助于理解状态流转、故障恢复或参数变化时使用；并列要点直接用表或列表。**所有文案必须写在语义化 HTML `.demo-panel` 中，JS 只切 `hidden` 与 `aria-pressed`**，否则站内搜索与 `Ctrl+F` 会漏索引）

## 2. 标题、子标题与摘要

- **标题**：一眼看出核心机制或结论，避免三项平铺、空泛大词或营销号口语。常见三类范式：
  - 单系统拆解：`产品名：[架构前提] 的 [机制 A] 与 [机制 B]`（如 `Codex：无状态 Agent Loop 的 Prompt 结构与前缀缓存`）
  - 实验结论 / 方法论：`[现象/手段] 如何 [决定/影响] [结果]` 或 `对象的核心机制`（如 `容器资源上限如何影响 Agent 评测分数`、`Agent 的手脑分离与状态外置`）
  - 范式 / 跨系统对照：`[主题]：[核心路线] 与 [关键演进]`（如 `Agent 时代的 Monorepo：工程收益与代码托管演进`）
- **子标题（`<h2>`）与内容严格对齐**：讲选型收益的写动机与放大效应；问「为什么扛不住」的只讲约束与成因；讲拆解的直接写架构或分工；讲边界的只收边界与局限。
- **摘要（`description`）**：一句话说明拆解对象与核心结论，**35–60 字符**（适配中英文术语混排，首页两行内收住），术语与正文统一。

## 3. 用词与中英文混排

- 使用工程师日常高频术语，**不生造僵硬翻译词**（禁用词表见 `check.mjs`：`原语`、`事件收件箱`、`延迟工具调用`、`保底配额`、`硬杀上限`、`高密超售`、`常驻感`、`非破坏压缩`、`长时 Agent`、`沙箱` 等）。
- 保留英文的技术词**全篇拼写与大小写必须统一**（如 `Runtime`、`Sandbox`、`Memory`、`Harness`、`Session`、`Subagent`、`Eval`、`RL`、`rollout`、`microVM`、`V8 Isolate`、`OverlayFS`、`Core Scheduling`、`Worker`、`Prompt Caching`、`requests` / `limits`、`OOM`、`webhook`、`token`）。
- 已有自然中文工程词的直接用中文（如 `资源超卖`、`容错`、`调度器`、`幂等`、`抽样误差`、`统计噪声`），数量用阿拉伯数字（如 `100 个文件`）。

## 4. 分类与标签

- `category`：保持少数稳定大类（`Agent Infra`、`分布式系统`、`工程实践`）。
- `tags`：字符串数组，**每篇固定 2–3 个**，优先复用已有标签，不与 `category` 重复，仅包含两类词：
  1. **具体技术模块 / 子领域**：如 `Runtime`、`Sandbox`、`Memory`、`Context`、`Eval`、`RL`、`Multi-Agent`、`Monorepo`；
  2. **技术来源 / 机构**：如 `Anthropic`、`DeepSeek`、`Cloudflare`、`OpenAI`、`Google`。
- 禁止泛系统属性词（`容错`、`异步架构`、`高可用`、`性能优化`）与近义词堆叠（如同时写 `Eval` 与 `Benchmark`）。

## 5. 常用组件速查片段

```html
<!-- 关键指标卡 -->
<div class="metrics" aria-label="关键数据">
  <div class="metric"><strong>10,000 → ~100</strong><span>1% 活跃度同时在线实例</span></div>
  <div class="metric"><strong>降低 99.9%</strong><span>工具定义 token 开销</span></div>
</div>

<!-- 双方案 / 两阶段卡片 -->
<div class="cards">
  <div class="card"><h3>阶段一：...</h3><p>...</p></div>
  <div class="card"><h3>阶段二：...</h3><p>...</p></div>
</div>

<!-- 次要细节折叠块（放所属小节内） -->
<details class="fold">
  <summary>展开看具体实现细节</summary>
  <div class="fold-body"><p>...</p></div>
</details>

<!-- 搜索安全的交互演示（仅用于状态/参数推演） -->
<div class="demo" id="demo-id">
  <button type="button" aria-pressed="true">场景一</button><button type="button" aria-pressed="false">场景二</button>
  <div class="demo-panel" aria-live="polite"><p>场景一推演结果（正文写在 DOM 中）。</p></div>
  <div class="demo-panel" aria-live="polite" hidden><p>场景二推演结果。</p></div>
</div>
<script>
{
 const demo=document.getElementById('demo-id'),btns=demo.querySelectorAll('button'),panels=demo.querySelectorAll('.demo-panel');
 btns.forEach((b,i)=>b.onclick=()=>{
   btns.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));
   panels.forEach((p,j)=>{p.hidden=j!==i;});
 });
}
</script>
```

## 6. 发布前门禁

1. 文件名使用英文小写与连字符（如 `posts/dsec-sandbox.html`），移除 `"draft": true`（`image` 字段已废弃，无需填写）。
2. 完成第 0 节五项必经校对。
3. 运行 `node build.mjs && node check.mjs`，确认结构、链接、脚本、摘要长度、标签与术语校验全部通过。
