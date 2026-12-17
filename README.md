# oreki-blog

中文静态技术博客，支持 HTML 片段和完整 HTML 页面。运行时无需第三方库。

## 云开发与本地预览

用 GitHub Codespaces 打开仓库后，查看端口 4321 的预览。配置会尝试自动执行 `npm start`。若未启动，可在项目根目录手动执行相同命令。使用 Node.js 22 或更新版本，无需安装依赖。修改文件后刷新页面即可。

执行 `node build.mjs` 生成 `dist/`。构建会替换整个输出目录，文章请保存在 `posts/` 下。

## 新增文章

在 `posts/` 新建英文或数字文件名，例如 `example.html`（也可以直接复制 `templates/post.html`，写作风格与用词约定见 `WRITING.md`）。以 JSON 注释开头，后面直接写正文。

```html
<!--
{"title":"Agent 的手脑分离与状态外置","date":"2026-12-16","category":"Agent Infra","tags":["Runtime","Sandbox","Anthropic"],"description":"Anthropic 将会话日志独立保存，Harness 重启后能接续任务，丢失的工作区文件则需另行恢复。","draft":true}
-->
<p>这里是正文。</p>
<h2>示例</h2>
<img src="{{media}}example.webp" loading="lazy" alt="队列长度随时间变化的示意图">
```

将 `draft` 改为 `false` 或移除后，文章会出现在首页、搜索和归档。标题点明问题，摘要用 35–60 个字符补充具体机制、取舍或实验结论，详见 [写作规范第 2 节](WRITING.md)。`tags` 为包含 2–3 个标签的字符串数组，用于首页标签筛选、文章页标签展示、关于页汇总和全文搜索。移除示例图片标签或放入对应图片。也可以在元数据之后放入以 `<!doctype html>` 开头的完整页面，自行管理导航与样式。仅发布可信的 HTML 和脚本。

修改 `site.json` 可替换站名、简介和媒体地址。

## 图片与容量

普通文章配图放在 `assets/images/`，引用时使用 `{{media}}example.webp`。迁移到对象存储时，先按相同相对路径上传图片，再把 `site.json` 中的 `mediaBase` 改为以斜杠结尾的 HTTPS 前缀，验证完再移出本地副本。单张图片也可以直接引用 HTTPS 地址。请勿提交密钥、临时签名或源照片。构建会复制整个 assets 目录，草稿资源也会被复制。私有资源需由独立的鉴权服务保护。

## GitHub Pages（可选，默认关闭）

源码仓库保持 Private。私有仓库发布 Pages 需要支持该能力的方案。个人仓库的 Pages 站点通常公开可读，私有预览请使用受限的开发端口。

仅在确认要公开网站后，进入 Settings → Pages，选择 GitHub Actions，然后在 Settings → Secrets and variables → Actions → Variables 创建仓库变量 `ENABLE_PAGES`，值设为 `true`。在 Actions 手动执行 Deploy blog to GitHub Pages 或推送 main 分支。只有 dist 目录会部署。删除变量会阻止后续发布，已发布的网站仍需单独下线。

