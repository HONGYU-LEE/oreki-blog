# oreki-blog

先区分审查、局部编辑、全文修订和新写。审查只给结论。局部编辑保留指定范围外的原文与用户未提交的修改。

写作流程见 [仓库写作入口](.agents/skills/oreki-blog-writer/SKILL.md)，编辑规范统一维护在 [WRITING.md](WRITING.md)。交付前必须校对。新稿从 [模板](templates/post.html) 生成。

使用 Node.js 22 或更新版本，无需安装依赖。草稿用 `npm run check:drafts` 单独预览和检查。发布前运行 `npm run check`，改动构建或校验逻辑时另跑 `npm test`。

给出预览和校对结果。用户明确授权后才能提交与推送到 main。推送前复核远端版本与实际差异，只提交本次涉及的源文件，保留他人修改。推送后核对 Pages 部署结果。
