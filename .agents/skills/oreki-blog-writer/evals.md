# 写作回归样例

把同一份输入分别交给新旧流程，使用两个隔离副本，不推送。记录各次文件差异、校验结果和人工判定。机械检查用 `npm test` 和 `npm run check`，内容判断用下表。

| 给写作者的请求 | 可核对的结果 | 人工复核 |
| --- | --- | --- |
| 给 Monorepo 加「读这篇要先懂的几个词」，其余不动。 | 以加卡前的版本为输入。用 `node check-concepts-only.mjs 原稿路径 posts/monorepo-source-control.html` 确认原稿可还原。卡数与链接有效。已有卡片时不重复添加。 | Google 选单仓和 Anthropic 换 Git 的背景、规模、周期都保留。 |
| 把 Anthropic、Cloudflare 和 Firecracker 的材料合写成 Sandbox 选型笔记，对照 DSec。 | 以 agent-sandbox.html 末尾原文为输入。月份升序，DSec 站内链接可达。 | 场景逐步改变系统能力、租户隔离和状态需求。明确 FnCall 属于调用方式。 |
| 只 review Multi-Agent 的成本倍数。 | 比较前后源文件，内容无变化。回答给出原始依据和分母。 | 对照 Anthropic《How we built our multi-agent research system》，单 Agent 和多 Agent 分别约为普通对话的 4 倍和 15 倍。不能推断固定任务的成本涨幅。 |

若原文或产品口径有变化，先复核样例中的预期结论，再分析新旧版本的差异。
