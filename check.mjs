import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

const root=resolve('dist');
const bannedWords=['原语','事件收件箱','延迟工具调用','保底配额','硬杀上限','高密超售','常驻感','非破坏压缩','长时 Agent','沙箱'];
const bannedTags=new Set(['容错','异步架构','高可用','性能优化','Benchmark']);

function checkSources(body,file){
  const html=body.replace(/<!--[\s\S]*?-->/g,'').trim();
  const fail=reason=>file+': 原文链接 — '+reason;
  const start=html.search(/<p>原文链接|<div class="sources">/);
  assert(start>=0,fail('missing source section'));
  const sources=html.slice(start);
  if(/^<p>原文链接（\d{4}-(?:0[1-9]|1[0-2])）· <a href="https?:\/\/[^"\s]+">[^<]+<\/a><\/p>$/.test(sources))return;

  const list=sources.match(/^<div class="sources">\s*<p><strong>原文链接<\/strong><\/p>\s*<ul>([\s\S]+)<\/ul>\s*<\/div>$/);
  assert(list,fail('use an inline dated link or a .sources list'));
  const rows=[...list[1].matchAll(/<li>([\s\S]*?)<\/li>/g)];
  assert(rows.length>=2 && !list[1].replace(/<li>[\s\S]*?<\/li>/g,'').trim(),fail('expected at least two list items'));
  const publishers=new Set();
  let previous='';
  for(const [,row] of rows){
    const item=row.trim().match(/^(?:([^<·]+?) · )?<a href="https?:\/\/[^"\s]+">[^<]+<\/a><span>（(\d{4}-(?:0[1-9]|1[0-2]))）<\/span>$/);
    assert(item,fail('each item needs one title link followed by its month'));
    const [,publisher,month]=item;
    publishers.add(publisher);
    assert(month>=previous,fail('sort sources by publication month'));
    previous=month;
  }
  assert(publishers.has(undefined) ? publishers.size===1 : publishers.size>1,
    fail('omit a shared publisher or label every item for multiple publishers'));
}

for(const f of readdirSync(root,{recursive:true})){
  if(!/\.(js|html)$/.test(f))continue;
  const file=resolve(root,f),data=readFileSync(file,'utf8');
  if(f.endsWith('.js')){new Script(data); continue}
  assert(!data.includes('{{media}}'),f);
  for(const [,code] of data.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
    if(code.trim())new Script(code);
  }
  for(const [,url] of data.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(?:[a-z]+:|#|\/\/)/i.test(url))continue;
    const target=resolve(dirname(file),decodeURIComponent(url.split(/[?#]/)[0]));
    assert(existsSync(target),f+' → '+url);
  }
}

for(const file of readdirSync('posts').filter(f=>f.endsWith('.html'))){
  const raw=readFileSync('posts/'+file,'utf8');
  const metaMatch=raw.match(/^\s*<!--\s*([\s\S]+?)\s*-->/);
  assert(metaMatch,'Missing metadata in '+file);
  const meta=JSON.parse(metaMatch[1]);
  if(meta.draft)continue;

  const descLen=[...(meta.description||'')].length;
  assert(descLen>=35&&descLen<=60,`${file}: description length ${descLen} outside 35-60 chars`);

  const tags=meta.tags||[];
  assert(tags.length>=2&&tags.length<=3,`${file}: expected 2-3 tags, got ${tags.length}`);
  for(const tag of tags){
    assert(!bannedTags.has(tag),`${file}: disallowed tag "${tag}"`);
    assert(tag!==meta.category,`${file}: tag "${tag}" duplicates category`);
  }

  for(const word of bannedWords){
    assert(!raw.includes(word),`${file}: avoid awkward/inconsistent term "${word}"`);
  }

  const body=raw.slice(metaMatch[0].length);
  assert(/<blockquote class="context">/.test(body),`${file}: missing <blockquote class="context">`);
  assert(/<div class="callout">/.test(body),`${file}: missing <div class="callout">`);
  checkSources(body,file);

  const proseOnly=body.replace(/<(pre|code|script)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const badRatio=proseOnly.match(/(?:^|[^\w.-])-\d+(?:\.\d+)?\s*[×%]/);
  assert(!badRatio,`${file}: avoid negative multiplier/percent "${badRatio?.[0].trim()}" (use 1 / N or 降低 XX%)`);

  for(const [,code] of body.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
    assert(!/[\u4e00-\u9fff]{4,}/.test(code),`${file}: keep Chinese copy in .demo-panel HTML rather than <script>`);
  }

  const built=readFileSync(resolve(root,'posts',file),'utf8');
  const mins=Number(built.match(/<span>(\d+) 分钟阅读<\/span>/)?.[1]||0);
  assert(mins>=1,`${file}: invalid reading time`);
}

console.log('Structure, links, sources, scripts, descriptions, tags and terminology checked.');
