import {createServer} from 'node:http';
import {readFileSync,watch} from 'node:fs';
import {resolve,extname} from 'node:path';
import {execFileSync} from 'node:child_process';
const drafts=process.argv.includes('--drafts');
const root=resolve(drafts?'dist-preview':'dist');
const build=()=>execFileSync(process.execPath,['build.mjs',...(drafts?['--drafts']:[])],{stdio:'inherit'});
build();
let timer;
for (const path of ['assets','posts','build.mjs','site.json','glossary.json','concepts.mjs']) watch(path,{recursive:true},()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>{try{build()}catch{console.error('Fix the error and save again.')}},120);
});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.json':'application/json'};
createServer((req,res)=>{
  try{
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(path.endsWith('/')) path+='index.html';
    const file=resolve(root,'.'+path);
    if(!file.startsWith(root+'/')) throw Error();
    const data=readFileSync(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(4321,drafts?'127.0.0.1':'0.0.0.0',()=>console.log('http://localhost:4321'));
