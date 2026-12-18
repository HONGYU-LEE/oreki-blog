import {readFileSync,writeFileSync} from 'node:fs';

const slug=process.argv[2];
if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug??''))throw Error('Usage: node new-post.mjs <lowercase-slug>');
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
const post=readFileSync('templates/post.html','utf8').replace('{{date}}',date);
const file='posts/'+slug+'.html';
writeFileSync(file,post,{flag:'wx'});
console.log('Created draft',file);
