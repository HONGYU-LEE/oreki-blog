# oreki-blog

中文静态技术博客，支持 HTML 片段和完整 HTML 页面。运行时无需第三方库。

## 云开发与本地预览

用 GitHub Codespaces 打开仓库后，查看端口 4321 的预览。配置会尝试自动执行 `npm start`。若未启动，可在项目根目录手动执行相同命令。使用 Node.js 22 或更新版本，无需安装依赖。修改文件后刷新页面即可。

执行 `npm run check` 构建并检查公开站点，结果写入 `dist/`。构建会替换整个输出目录，文章源文件保存在 `posts/` 下。

## 新增文章

在项目根目录执行 `npm run new -- my-topic`，从 [模板](templates/post.html) 生成 `posts/my-topic.html`。默认草稿，使用上海日期，不覆盖同名文件。替换所有双花括号占位符，保留需要的媒体路径变量。详见 [写作规范](WRITING.md)。

- `npm run preview` 在本机 4321 端口预览草稿和正式文章，输出到 `dist-preview/`。不要同时启动 `npm start`。
- `npm run check:drafts` 对含草稿的预览执行完整检查。`npm run check` 只构建和校验正式文章。`npm test` 在临时目录运行回归测试。
- 草稿标志只控制站点生成。公开仓库中的源文件和 assets 仍可公开访问，未公开的材料请保留在本地。

元数据使用 JSON 注释，例如

```html
<!--
{"title":"Agent 的手脑分离与状态外置","date":"2026-12-16","category":"Agent Infra","tags":["Runtime","Sandbox"],"sources":["Anthropic"],"description":"Anthropic 将会话日志独立保存，Harness 重启后能接续任务，丢失的工作区文件则需另行恢复。","draft":true}
-->
<p>这里是正文。</p>
<h2>示例</h2>
<img src="{{media}}example.webp" loading="lazy" alt="队列长度随时间变化的示意图">
```

首次发布时核实 `date`。日后实质扩写或纠正结论时，另填 `updated`，详见 [日期规则](WRITING.md#发布日期和更新时间)。首页可切换[最近更新](https://hongyu-lee.github.io/oreki-blog/?sort=updated)，归档按首次发布日期排列。

将 `draft` 改为 `false` 或移除后，文章会出现在首页、搜索和归档。标题点明问题，摘要用 40–95 个字符说清拆解对象、核心机制与关键结论或边界，详见 [写作规范第 2 节](WRITING.md)。`tags` 填 1–3 个技术主题，`sources` 单独列出原文署名机构并去重。详见 [分类与来源规则](WRITING.md#4-分类技术标签与文章来源)。首页可组合筛选，例如 [Cloudflare 的 Sandbox 文章](https://hongyu-lee.github.io/oreki-blog/?source=Cloudflare&tag=Sandbox)。旧版机构标签链接仍可使用。移除示例图片标签或放入对应图片。也可以在元数据之后放入以 `<!doctype html>` 开头的完整页面，自行管理导航与样式。仅发布可信的 HTML 和脚本。

修改 `site.json` 可替换站名、简介和媒体地址。

## 图片与容量

普通文章配图放在 `assets/images/`，引用时使用 `{{media}}example.webp`。迁移到对象存储时，先按相同相对路径上传图片，再把 `site.json` 中的 `mediaBase` 改为以斜杠结尾的 HTTPS 前缀，验证完再移出本地副本。单张图片也可以直接引用 HTTPS 地址。请勿提交密钥、临时签名或源照片。构建会复制整个 assets 目录，草稿资源也会被复制。私有资源需由独立的鉴权服务保护。

## GitHub Pages

[访问博客](https://hongyu-lee.github.io/oreki-blog/)。Pages 使用 GitHub Actions，仓库变量 `ENABLE_PAGES` 为 `true` 时，推送 main 或手动触发工作流会构建、校验并部署 `dist/`。校验失败时停止上传。删除变量会阻止后续部署，已经发布的网站仍需单独下线。
