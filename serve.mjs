import {createServer} from 'node:http';
import {readFileSync,watch} from 'node:fs';
import {resolve,extname} from 'node:path';
import {execFileSync} from 'node:child_process';
const build=()=>execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'});
build();
let timer;
for (const path of ['assets','posts','build.mjs','site.json']) watch(path,{recursive:true},()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>{try{build()}catch{console.error('Fix the error and save again.')}},120);
});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.json':'application/json'};
createServer((req,res)=>{
  try{
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(path.endsWith('/')) path+='index.html';
    const file=resolve('dist','.'+path);
    if(!file.startsWith(resolve('dist')+'/')) throw Error();
    const data=readFileSync(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(4321,'0.0.0.0',()=>console.log('http://localhost:4321'));
