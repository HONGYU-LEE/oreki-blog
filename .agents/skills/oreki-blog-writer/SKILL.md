---
name: oreki-blog-writer
description: Write, edit, proofread, preview, and publish concise Chinese technical digest posts for the oreki-blog repository. Use whenever the user asks to summarize a technical blog post or paper into oreki-blog, edit existing blog articles, or manage oreki-blog content.
---
# oreki-blog Writing & Mandatory Review Workflow

Treat `WRITING.md` as the single source of truth for article archetypes, title/summary rules, source list formatting, wording, component snippets, and tag policy, paired with `templates/post.html`. **Step 3 (Mandatory Review) is a hard gate and must NEVER be skipped before delivering a draft or pushing.**

## Step 1: Read Standards, Analyze Context & Cross-Check
- Read `WRITING.md` and `templates/post.html`.
- Read the primary source(s) in full. Verify mechanisms, exact metrics, evaluation scope (measured vs. estimated), limitations, and original publication year-month (`YYYY-MM`).
- **Anchor Original Context**: Identify who built the system, under what business constraint (offline training / online hosting / internal debugging / platform adoption), what macro pain point drove it, and what vendor assumptions it carries.
- **Community Cross-Check**: Search for high-signal engineering discussions (HN, production post-mortems, deep reading notes) to uncover real-world pitfalls or unquantified gaps omitted by official posts. Verify exact URLs and strictly separate external commentary from primary-source facts.

## Step 2: Draft the Post
- Calibrate for **mid-to-senior engineers**: skip 101 boilerplate and CLI/product manual trivia; go straight to motivation, core structural pivot, trade-offs, and production constraints.
- Create/edit `posts/<ascii-slug>.html` from `templates/post.html` (omit deprecated `image`; `tags` strictly 2–3 entries: concrete technical modules + source, never duplicating `category`).
- Follow `WRITING.md` §2 for homepage-recall titles and `description` (35–60 chars, no meta-filler like 「本文介绍 / 拆解 / 看看如何」, directly state mechanism, condition, or result).
- Keep fixed structural slots (`context`, primary `svg`, `callout`, optional `notes`, source block) distinct from body presentation containers (pick 2–3 from `.metrics`, `<pre><code>`, `<blockquote>`, `<table>`/`<ul>`, `.cards`, `<details class="fold">`, optional `.demo`).
- Keep SVGs uniform (`viewBox="0 0 680 ..."`, `font-size="10.5–13"`, theme CSS variables only); in multi-system comparisons, draw ONE concrete system per SVG and put cross-system mapping in a table.
- Keep `.demo` copy in semantic `.demo-panel` HTML (JS toggles `hidden` and `aria-pressed` only) so site search and `Ctrl+F` stay 100% indexed.
- Follow `WRITING.md` §1 & `check.mjs` for source formatting: inline `原文链接（YYYY-MM）· <a href="...">Title</a>` for single-source posts; chronological `<div class="sources">` list for multi-source posts (omit publisher prefix if shared; prefix every item with `机构名 · ` when multiple publishers are cited).

## Step 3: Mandatory Self-Review & Revision (Hard Gate)
Before previewing or delivering, verify and fix all 5 checks:
1. **Context, Fact & Scope Accuracy**: Original scenario, adoption rationale ("why"), mechanism nuances, measured vs. estimated, and primary facts vs. synthesis/external links strictly separated and accurately attributed.
2. **Zero Cross-Block Redundancy**: `description`, `context`, opening `<p>`, `.metrics`, `<pre><code>`, tables/cards, SVG, folds, `.demo`, `.callout`, and `.notes` do not repeat the same facts.
3. **Mid-to-Senior Conciseness**: No rigid reading-time ceiling; remove 101 filler while letting length follow technical density.
4. **Terminology & Numeric Formatting**: Zero banned/awkward terms (`check.mjs`), consistent English casing (`Runtime`, `Sandbox`, `Memory`, `Harness`, `Session`, `Subagent`, `Dynamic Worker`, `token`), ratios as `A → B`, `1 / N`, or `降低 XX%`.
5. **Title/Summary, Heading, Links & Script Alignment**: Confirm title + summary complement each other; update internal link text if any title changed; every `<h2>` matches its section; `tags` has 2–3 entries; `.sources` passes chronological/publisher checks; `<script>` blocks contain zero Chinese prose.

## Step 4: Build & Automated Gate
- Run `node build.mjs && node check.mjs` in the repository root and confirm all checks pass.

## Step 5: Preview & Deliver
- Provide a self-contained HTML preview artifact (`body.blog-preview` scoped CSS, light/dark toggle, TOC, SVG, demos; `UserFacing: true`, `RequestFeedback: false`) unless the user requested text/diff only.
- Briefly summarize key self-review fixes made.
- Wait for user confirmation before `git commit` and `git push origin main` (unless already authorized).
