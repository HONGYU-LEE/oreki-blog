import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const root=resolve('dist');
for(const f of readdirSync(root,{recursive:true})){
  if(!/\.(js|html)$/.test(f))continue;
  const file=resolve(root,f),data=readFileSync(file,'utf8');
  if(f.endsWith('.js')){new Script(data); continue}
  assert(!data.includes('{{media}}'),f);
  for(const [,url] of data.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(?:[a-z]+:|#|\/\/)/i.test(url))continue;
    const target=resolve(dirname(file),decodeURIComponent(url.split(/[?#]/)[0]));
    assert(existsSync(target),f+' → '+url);
  }
}
console.log('Links, media and JavaScript checked.');
