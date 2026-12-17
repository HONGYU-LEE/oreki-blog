import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

const root=resolve('dist');
const bannedWords=['原语','事件收件箱','延迟工具调用','保底配额','硬杀上限','高密超售','常驻感','非破坏压缩','长时 Agent','沙箱'];
const bannedTags=new Set(['容错','异步架构','高可用','性能优化','Benchmark']);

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
  const tags=meta.tags||[];
  assert(tags.length>=2&&tags.length<=4,`${file}: expected 2-4 tags, got ${tags.length}`);
  for(const tag of tags){
    assert(!bannedTags.has(tag),`${file}: disallowed tag "${tag}"`);
  }
  for(const word of bannedWords){
    assert(!raw.includes(word),`${file}: avoid awkward/inconsistent term "${word}"`);
  }
  const built=readFileSync(resolve(root,'posts',file),'utf8');
  const mins=Number(built.match(/<span>(\d+) 分钟阅读<\/span>/)?.[1]||0);
  assert(mins>=1&&mins<=6,`${file}: reading time ${mins}m exceeds 6m budget`);
}

console.log('Links, media, scripts, tags, length and terminology checked.');
