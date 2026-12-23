import {readFileSync,writeFileSync,readdirSync,rmSync,cpSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderConcepts} from './concepts.mjs';
const drafts=process.argv.includes('--drafts');
const output=drafts?'dist-preview':'dist';
const read=f=>readFileSync(f,'utf8');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const site=JSON.parse(read('site.json'));
const mediaBase=site.mediaBase||'../assets/images/';
if(!mediaBase.endsWith('/')||!(mediaBase==='../assets/images/'||/^https:\/\//.test(mediaBase)))throw Error('Invalid mediaBase');
function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(value);
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
const articles=readdirSync('posts').filter(f=>f.endsWith('.html')).map(file=>{
  if(!/^[\w-]+\.html$/.test(file))throw Error('Use an ASCII slug for '+file);
  const raw=read('posts/'+file);
  const meta=raw.match(/^\s*<!--\s*([\s\S]+?)\s*-->/);
  if(!meta)throw Error('Missing metadata in '+file);
  const a=JSON.parse(meta[1]);
  if(a.draft!==undefined&&typeof a.draft!=='boolean')throw Error('Invalid draft flag in '+file);
  if(a.draft&&!drafts)return null;
  for(const key of ['date','title','description','category'])if(!a[key])throw Error('Missing '+key+' in '+file);
  if(!validDate(a.date))throw Error('Invalid date in '+file);
  if(a.updated!==undefined&&(!validDate(a.updated)||a.updated<a.date)){
    throw Error(file+': updated must be a valid YYYY-MM-DD on or after date');
  }
  if(a.image&&(!/^[\w.-]+$/.test(a.image)||!existsSync('assets/'+a.image)))throw Error('Missing image '+a.image);
  for(const key of ['tags','sources']){
    if(!Array.isArray(a[key]))throw Error('Expected an array for '+key+' in '+file);
    a[key]=[...new Set(a[key].map(t=>String(t).trim()).filter(Boolean))];
  }
  a.body=raw.slice(meta[0].length).trim().replaceAll('{{media}}',()=>esc(mediaBase));
  a.body=renderConcepts(a.body,file,esc);
  a.text=a.body.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  const cjk=(a.text.match(/[\u4e00-\u9fff]/g)||[]).length;
  const words=(a.text.replace(/[\u4e00-\u9fff]/g,' ').match(/[A-Za-z0-9]+/g)||[]).length;
  a.minutes=Math.max(1,Math.ceil(cjk/320+words/200));
  return {...a,file};
}).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date)||a.file.localeCompare(b.file));
rmSync(output,{recursive:true,force:true});
mkdirSync(output+'/posts',{recursive:true});cpSync('assets',output+'/assets',{recursive:true});
const save=(file,s)=>writeFileSync(output+'/'+file,s);
const paths={search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l-1-1"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',down:'<path d="m6 9 6 6 6-6"/>'};
const icon=k=>`<svg aria-hidden="true" class="${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`;
const date=a=>`<time datetime="${a.date}">${a.date}</time>`;
function dates(a,detail){
  const published=detail?`<span>发布于 ${date(a)}</span>`:date(a);
  if(!a.updated||a.updated===a.date)return published;
  const short=!detail&&a.date.slice(0,4)===a.updated.slice(0,4);
  return published+`<span class="updated">更新于 <time datetime="${a.updated}">${short?a.updated.slice(5):a.updated}</time></span>`;
}
const meta=(a, categoryLink=false)=>`<div class="meta">
  ${categoryLink
    ? `<a class="topic" href="../index.html?category=${encodeURIComponent(a.category)}">${esc(a.category)}</a>`
    : `<span class="topic">${esc(a.category)}</span>`}
  ${dates(a,categoryLink)}<span>${a.minutes} 分钟阅读</span>
</div>`;
const tagList=(tags,base='./')=>tags.length?`<div class="tags" aria-label="文章标签">${tags.map(t=>`<a class="tag" data-tag="${esc(t)}" href="${base}index.html?tag=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>`:'';
const sourceList=(sources,base)=>`<div class="attribution"><span>来源</span>${sources.map(name=>
  `<a data-source="${esc(name)}" href="${base}index.html?source=${encodeURIComponent(name)}">${esc(name)}</a>`
).join('')}</div>`;
const labels=(a,base)=>`<div class="labels">${tagList(a.tags,base)}${sourceList(a.sources,base)}</div>`;
const page=(active,title,body,desc=site.subtitle,base='./')=>`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ${esc(site.name)}</title><meta name="description" content="${esc(desc)}">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('notes-theme')||'light'}catch{}</script>
<link rel="icon" href="${base}assets/mark.svg"><link rel="stylesheet" href="${base}assets/main.css?v=${versions.css}">
<script defer src="${base}assets/index.js?v=${versions.index}"></script><script defer src="${base}assets/site.js?v=${versions.site}"></script></head>
<body data-base="${base}"><header class="site-header"><div class="wrap bar"><a class="brand" href="${base}index.html"><span class="brand-mark" aria-hidden="true">&gt;_</span>${esc(site.name)}</a>
<nav>${[['index','首页'],['archive','归档'],['about','关于']].map(([key,label])=>`<a href="${base}${key}.html" ${active===key?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="actions"><button id="search" aria-label="搜索文章" title="搜索文章 (/)">${icon('search')}</button><button id="theme" aria-label="切换深浅主题">${icon('moon')}${icon('sun')}</button></div></div></header>
<main id="content">${body}</main><footer class="site-footer"><div class="wrap">© ${new Date().getUTCFullYear()} ${esc(site.name)}</div></footer>
<dialog aria-label="搜索文章"><div class="searchbar">${icon('search')}<input type="search" placeholder="搜索标题、分类、标签、来源或正文" aria-label="搜索标题、分类、标签、来源或正文" autofocus><button id="close" aria-label="关闭搜索">${icon('close')}</button></div><div id="results" aria-live="polite"></div></dialog>
</body></html>`;
save('assets/index.js','window.notes='+JSON.stringify(articles.map(({title,category,tags,sources,text,description,file})=>({title,category,tags,sources,text,description,file})))+';');
// Let returning readers fetch new styles, behavior and search data independently.
const version=file=>createHash('sha256').update(readFileSync(output+'/assets/'+file)).digest('hex').slice(0,12);
const versions={css:version('main.css'),site:version('site.js'),index:version('index.js')};
const cats=[...new Set(articles.map(a=>a.category))];
function counts(key){
  const totals=new Map();
  for(const article of articles){
    for(const value of article[key])totals.set(value,(totals.get(value)||0)+1);
  }
  return [...totals].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh-CN'));
}
const tagCounts=counts('tags'),sourceCounts=counts('sources');
save('index.html',page('index',site.title,`<section class="wrap home-intro">
  <h1>${esc(site.title)}</h1>
  <p>${esc(site.subtitle)}</p>
</section>
<section class="wrap feed" aria-labelledby="latest">
  <div class="toolbar">
    <h2 id="latest">最新文章</h2>
    <div class="sort-options" role="group" aria-label="文章排序" hidden>
      <button type="button" data-sort="published" aria-pressed="true">最新发布</button>
      <button type="button" data-sort="updated" aria-pressed="false">最近更新</button>
    </div>
    <div class="filters">
      <label class="category"><select id="category" aria-label="筛选文章分类">
        <option value="">全部分类</option>
        ${cats.map(c=>`<option>${esc(c)}</option>`).join('')}
      </select>${icon('down')}</label>
      <label class="category"><select id="source" aria-label="筛选文章来源">
        <option value="">全部来源</option>
        ${sourceCounts.map(([name,n])=>`<option value="${esc(name)}">${esc(name)} (${n})</option>`).join('')}
      </select>${icon('down')}</label>
    </div>
  </div>
  ${tagCounts.length?`<div class="tag-bar" role="group" aria-label="按标签筛选">
    <button type="button" class="tag" data-tag="" aria-pressed="true">全部标签</button>
    ${tagCounts.map(([t,n])=>`<button type="button" class="tag" data-tag="${esc(t)}" aria-pressed="false">#${esc(t)}<span>${n}</span></button>`).join('')}
  </div>`:''}
  ${articles.map(a=>`<article class="entry" data-activity="${a.updated||a.date}" data-revised="${a.updated&&a.updated!==a.date?'1':'0'}" data-category="${esc(a.category)}" data-tags="${esc(JSON.stringify(a.tags))}" data-sources="${esc(JSON.stringify(a.sources))}">
    <a class="entry-link" href="posts/${a.file}">
      ${meta(a)}
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.description)}</p>
    </a>
    ${labels(a,'./')}
  </article>`).join('')}
  <p id="empty-feed" class="empty-feed" hidden>没有匹配当前筛选条件的文章。<button type="button" id="reset-filter">清除筛选</button></p>
</section>`));
const years=[...new Set(articles.map(a=>a.date.slice(0,4)))];
save('archive.html',page('archive','文章归档',`<section class="wrap document">
  <h1>文章归档</h1>
  ${years.map(y=>`<h2>${y} 年</h2>${articles.filter(a=>a.date.startsWith(y)).map(a=>`
    <a class="row" href="posts/${a.file}">${date(a)}<strong>${esc(a.title)}</strong></a>`
  ).join('')}`).join('')}
</section>`));
save('about.html',page('about','关于',`<section class="wrap document">
  <h1>关于我</h1>
  <p>${esc(site.about)}</p>
  <h2>写作主题</h2>
  ${cats.map(c=>`<a class="row" href="index.html?category=${encodeURIComponent(c)}">
    ${esc(c)}<span>${articles.filter(a=>a.category===c).length} 篇</span>
  </a>`).join('')}
  ${sourceCounts.length?`<h2>文章来源</h2>
  ${sourceCounts.map(([name,n])=>`<a class="row" href="index.html?source=${encodeURIComponent(name)}">${esc(name)}<span>${n} 篇</span></a>`).join('')}`:''}
  ${tagCounts.length?`<h2>技术标签</h2>
  <div class="tags about-tags">
    ${tagCounts.map(([t,n])=>`<a class="tag" href="index.html?tag=${encodeURIComponent(t)}">#${esc(t)}<span>${n}</span></a>`).join('')}
  </div>`:''}
</section>`));
for (const a of articles) {
  const full=/^(?:<!doctype\s+html|<html\b)/i.test(a.body);
  const article=`<div class="wrap article-shell">
    <article>
      <header class="article-header">
        <h1>${esc(a.title)}</h1>
        <p class="article-summary">${esc(a.description)}</p>
        ${meta(a,true)}
        ${labels(a,'../')}
      </header>
      <div class="article-layout">
        <aside class="article-toc" aria-label="文章目录" hidden>
          <details open>
            <summary>目录</summary>
            <ol></ol>
          </details>
        </aside>
        <div class="reading">
          <div class="prose">${a.body}</div>
          <footer class="article-footer"><a href="../index.html">返回首页</a></footer>
        </div>
      </div>
    </article>
  </div>`;
  save('posts/'+a.file,full?a.body:page('',a.title,article,a.description,'../'));
}
console.log('Built',articles.length,'articles.');
