import test from 'node:test';
import assert from 'node:assert/strict';
import {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const meta={title:'测试文章',date:'2026-12-18',category:'工程实践',tags:['Monorepo'],sources:['Google'],
  description:'测试文章用于检查跨页链接、术语复用和草稿隔离，所有测试只写入临时目录，避免影响站点。'};
const card='<!-- concepts [{"term":"Piper","target":"piper","label":"跨项目提交"}] -->\n';
const body=`<blockquote class="context"><p>背景</p></blockquote>
${card}<p id="piper" class="concept-target">原文</p>
<div class="callout">边界</div>
<p>原文链接（2026-01）· <a href="https://research.google/">Google</a></p>`;
const source=(html=body,fields={})=>'<!--'+JSON.stringify({...meta,...fields})+'-->\n'+html;
function fixture(t){
  const cwd=mkdtempSync(join(tmpdir(),'oreki-blog-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  for(const file of ['assets','templates','site.json','build.mjs','check.mjs','concepts.mjs','glossary.json','check-concepts-only.mjs','new-post.mjs']){
    cpSync(file,join(cwd,file),{recursive:true});
  }
  mkdirSync(join(cwd,'posts'));
  const put=(file,data)=>writeFileSync(join(cwd,file),data);
  const get=file=>readFileSync(join(cwd,file),'utf8');
  function run(args,error){
    const result=spawnSync(process.execPath,args,{cwd,encoding:'utf8'});
    if(error){
      assert.notEqual(result.status,0);
      assert.match(result.stderr,error);
    }else assert.equal(result.status,0,result.stderr);
  }
  put('posts/a.html',source());
  return {cwd,put,get,run};
}

test('only cards and anchors can be added in a scoped edit',t=>{
  const {put,run}=fixture(t);
  put('before.html',source(body.replace(card,'').replace(' id="piper" class="concept-target"','')));
  const cmd=['check-concepts-only.mjs','before.html','posts/a.html'];
  run(cmd);
  put('posts/a.html',source(body.replace('id="piper" class="concept-target"','class="concept-target" id="piper"')));
  run(cmd);
  put('before-existing.html',source(body.replace(card,'').replace('<p id="piper" class="concept-target">原文</p>','<figure class="diagram-box"><svg></svg></figure><h2 id="citc">工作区</h2>')));
  const multiCard='<!-- concepts [{"term":"Piper","target":"piper","label":"图"},{"term":"CitC","target":"citc","label":"工作区"}] -->\n';
  put('after-existing.html',source(body.replace(card,multiCard).replace('<p id="piper" class="concept-target">原文</p>','<figure id="piper" class="diagram-box concept-target"><svg></svg></figure><h2 id="citc" class="concept-target">工作区</h2>')));
  run(['check-concepts-only.mjs','before-existing.html','after-existing.html']);
  put('posts/a.html',source(body.replace('背景','')));
  run(cmd,/changes outside/);
});

test('drafts stay out of public pages and search, and preview validates them',t=>{
  const {cwd,put,get,run}=fixture(t);
  run(['new-post.mjs','draft-1']);
  assert.match(get('posts/draft-1.html'),/"date":"\d{4}-\d{2}-\d{2}"/);
  run(['new-post.mjs','draft-1'],/EEXIST/);
  run(['build.mjs','--drafts']);
  run(['check.mjs','--drafts'],/unresolved template/);
  put('posts/draft-1.html',source(body.replace('class="context"',''),{draft:true,title:'draft-sentinel'}));
  run(['build.mjs','--drafts']);
  run(['check.mjs','--drafts'],/missing <blockquote/);
  put('posts/draft-1.html',source(body,{draft:true,title:'draft-sentinel'}));
  run(['build.mjs','--drafts']);
  run(['check.mjs','--drafts']);
  run(['build.mjs']);
  run(['check.mjs']);
  assert(!existsSync(join(cwd,'dist/posts/draft-1.html')));
  for(const file of ['index.html','archive.html','assets/index.js']){
    assert(!get('dist/'+file).includes('draft-sentinel'));
    assert(get('dist-preview/'+file).includes('draft-sentinel'));
  }
});

test('cross-page IDs, comment stripping and generated counts',t=>{
  const {put,get,run}=fixture(t);
  put('posts/b.html',source('<a href="./a.html?source=test#piper">Piper</a><!-- <i id="piper">omit-me</i> -->'+body));
  run(['build.mjs']);
  run(['check.mjs']);
  assert(!get('dist/assets/index.js').includes('omit-me'));
  const path='dist/posts/a.html';
  put(path,get(path).replace('1 个</span>','7 个</span>'));
  run(['check.mjs'],/wrong concept count/);
});

for(const [name,html,fields,reason] of [
  ['bad card target',body.replace('"target":"piper"','"target":"bad"'),{},/missing anchor/],
  ['bad cross-page anchor','<a href="./a.html#bad">link</a>'+body,{},/missing anchor/],
  ['duplicate ID',"<i id='piper'></i>"+body,{},/duplicate ID/],
  ['duplicate tag',body,{tags:['Google',' Google ','Monorepo']},/duplicate tags/],
  ['empty tag',body,{tags:['Google',' ']},/non-empty tags/],
  ['publisher as tag',body,{tags:['openai']},/move publisher/],
  ['four technical tags',body,{tags:['Runtime','MCP','Sandbox','Context']},/1-3 technical tags/],
  ['missing topics',body,{tags:[]},/non-empty tags/],
  ['missing sources',body,{sources:[]},/non-empty sources/],
  ['duplicate source',body,{sources:['Google','google']},/duplicate sources/],
  ['unrelated publisher',body,{sources:['Google','AWS']},/one original needs one source/],
  ['source placeholder',body.replace('research.google','example.com'),{},/placeholder URL/],
  ['invalid month',body.replace('2026-01','2026-13'),{},/原文链接/],
  ['missing article','<a href="./absent.html">link</a>'+body,{},/missing local file/]
]){
  test('reject '+name,t=>{
    const {put,run}=fixture(t);
    put('posts/b.html',source(html,fields));
    run(['build.mjs']);
    run(['check.mjs'],reason);
  });
}

test('asset versions change only when their contents change',t=>{
  const {put,get,run}=fixture(t);
  const versions=()=>[...get('dist/posts/a.html').matchAll(/assets\/(?:main\.css|index\.js|site\.js)\?v=([a-f0-9]+)/g)].map(m=>m[1]);
  run(['build.mjs']);
  const before=versions();
  assert.equal(before.length,3);
  put('assets/main.css',get('assets/main.css')+'\n/* updated */');
  run(['build.mjs']);
  run(['check.mjs']);
  const after=versions();
  assert.notEqual(before[0],after[0]);
  assert.deepEqual(before.slice(1),after.slice(1));
});

test('display revision dates separately, keeping the feed and archive in publication order',t=>{
  const {put,get,run}=fixture(t);
  put('posts/b.html',source(body,{date:'2026-12-15',updated:'2026-12-19'}));
  put('posts/c.html',source(body,{date:'2025-12-31',updated:'2026-12-20'}));
  put('posts/d.html',source(body,{date:'2026-12-01',updated:'2026-12-01'}));
  run(['build.mjs']);
  run(['check.mjs']);
  const home=get('dist/index.html'), archive=get('dist/archive.html');
  assert.deepEqual([...home.matchAll(/class="entry" data-activity="([^"]+)" data-revised="([01])"/g)].map(m=>[m[1],m[2]]),
    [['2026-12-18','0'],['2026-12-19','1'],['2026-12-01','0'],['2026-12-20','1']]);
  assert.match(home,/更新于 <time datetime="2026-12-19">12-19<\/time>/);
  assert.match(home,/更新于 <time datetime="2026-12-20">2026-12-20<\/time>/);
  assert.match(get('dist/posts/b.html'),/发布于 .*2026-12-15.*更新于 .*2026-12-19/);
  for(const name of ['a','d'])assert(!get('dist/posts/'+name+'.html').includes('更新于'));
  assert(!archive.includes('更新于')&&!archive.includes('2026-12-20'));
  assert.match(archive,/2026 年[\s\S]*posts\/a.html[\s\S]*posts\/b.html[\s\S]*2025 年[\s\S]*posts\/c.html/);
});

test('recent-updates sort prioritizes same-day revisions and syncs feed state and URL',async t=>{
  const {Script}=await import('node:vm');
  const {put,get,run}=fixture(t);
  put('posts/a.html',source(body,{date:'2026-12-22'}));
  put('posts/b.html',source(body,{date:'2026-12-21'}));
  put('posts/c.html',source(body,{date:'2026-12-18',updated:'2026-12-21'}));
  put('posts/d.html',source(body,{date:'2026-12-17',updated:'2026-12-21'}));
  put('posts/e.html',source(body,{date:'2026-12-21',updated:'2026-12-21'}));
  run(['build.mjs']);
  run(['check.mjs']);
  const home=get('dist/index.html');
  const parsed=[...home.matchAll(/class="entry" data-activity="([^"]+)" data-revised="([01])" data-category="([^"]+)" data-tags="([^"]+)" data-sources="([^"]+)"[\s\S]*?href="posts\/([^"]+)"/g)]
    .map(m=>({
      slug:m[6], hidden:false,
      dataset:{activity:m[1],revised:m[2],category:m[3],tags:m[4].replaceAll('&quot;','"'),sources:m[5].replaceAll('&quot;','"')}
    }));
  assert.deepEqual(parsed.map(e=>e.slug),['a.html','b.html','e.html','c.html','d.html']);

  function mount(initialUrl){
    const localEntries=parsed.map(e=>({slug:e.slug,hidden:false,dataset:{...e.dataset}}));
    let order=[...localEntries];
    const feed={dataset:{}};
    const buttons=['published','updated'].map(sort=>{
      const attrs={'aria-pressed':String(sort==='published')};
      return {dataset:{sort},onclick:null,setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]}};
    });
    const sorting={hidden:true};
    const emptyFeed={hidden:true,before(...nodes){order=[...nodes]}};
    const select={value:'',options:[{value:''},{value:'工程实践'}],onchange:null};
    const sourceEl={value:'',options:[{value:''},{value:'Google'}],onchange:null};
    const latest={classList:{add(){}}};
    const dialog={open:false,querySelector(){return {value:'',oninput:null}},showModal(){},close(){}};
    const location={href:initialUrl};
    const history={replaceState(_s,_t,u){location.href=String(u)}};
    const document={
      documentElement:{dataset:{}},body:{dataset:{base:'./'}},
      querySelector(q){
        return {'#theme':{},dialog,'#results':{},'#search':{},'#close':{},'#category':select,'#source':sourceEl,
          '.tag-bar':null,'.feed':feed,'.sort-options':sorting,'#empty-feed':emptyFeed,'#reset-filter':null,
          '#latest':latest,'.prose':null,'.article-toc':null}[q]??null;
      },
      querySelectorAll(q){
        return {'.entry':localEntries,'.sort-options button':buttons,'.entry a[data-source]':[],'.tag-bar .tag':[],'.entry .tag[data-tag]':[],'.concepts':[]}[q]??[];
      },
      addEventListener(){}
    };
    const sandbox={document,window:{notes:[]},location,history,URL,localStorage:{setItem(){}},addEventListener(){}};
    new Script(get('dist/assets/site.js')).runInNewContext(sandbox);
    return {getOrder:()=>order.map(e=>e.slug),feed,buttons,location};
  }

  const app=mount('https://example.test/index.html');
  assert.equal(app.feed.dataset.sort,'published');
  assert.deepEqual(app.getOrder(),['a.html','b.html','e.html','c.html','d.html']);

  app.buttons[1].onclick();
  assert.equal(app.feed.dataset.sort,'updated');
  assert.equal(app.buttons[1].getAttribute('aria-pressed'),'true');
  assert.equal(app.buttons[0].getAttribute('aria-pressed'),'false');
  assert.equal(app.location.href,'https://example.test/index.html?sort=updated');
  assert.deepEqual(app.getOrder(),['a.html','c.html','d.html','b.html','e.html']);

  app.buttons[0].onclick();
  assert.equal(app.feed.dataset.sort,'published');
  assert.equal(app.location.href,'https://example.test/index.html');
  assert.deepEqual(app.getOrder(),['a.html','b.html','e.html','c.html','d.html']);

  const direct=mount('https://example.test/index.html?sort=updated');
  assert.equal(direct.feed.dataset.sort,'updated');
  assert.equal(direct.buttons[1].getAttribute('aria-pressed'),'true');
  assert.equal(direct.buttons[0].getAttribute('aria-pressed'),'false');
  assert.deepEqual(direct.getOrder(),['a.html','c.html','d.html','b.html','e.html']);
});

test('reject illegal revision dates and revisions before publication',t=>{
  const {put,run}=fixture(t);
  for(const updated of ['2026-12-17','2027-02-29','2026-13-01','2027-1-1','',null,20261219]){
    put('posts/a.html',source(body,{updated}));
    run(['build.mjs'],/a.html: updated/);
  }
  put('posts/a.html',source(body,{updated:'2028-02-29'}));
  run(['build.mjs']);
});

test('source filter counts posts once per publisher and checks multi-source labels',t=>{
  const {put,get,run}=fixture(t);
  const html=body.slice(0,body.indexOf('<p>原文链接'))+`<div class="sources">
    <p><strong>原文链接</strong></p><ul>
    <li>Google · <a href="https://research.google/">A</a><span>（2026-01）</span></li>
    <li>Google · <a href="https://research.google/blog/">B</a><span>（2026-02）</span></li>
    <li>Cloudflare · <a href="https://blog.cloudflare.com/">C</a><span>（2026-03）</span></li>
    </ul></div>`;
  put('posts/b.html',source(html,{sources:['Cloudflare','Google']}));
  run(['build.mjs']);
  run(['check.mjs']);
  const home=get('dist/index.html');
  assert(home.includes('<option value="Google">Google (2)</option>'));
  assert(home.includes('<option value="Cloudflare">Cloudflare (1)</option>'));
  assert(!home.includes('data-tag="Google"'));
  assert(get('dist/posts/b.html').includes('../index.html?source=Cloudflare'));
  assert(get('dist/about.html').includes('index.html?source=Google'));
  assert(get('dist/assets/index.js').includes('"sources":["Cloudflare","Google"]'));
  put('posts/b.html',source(html,{sources:['Google']}));
  run(['build.mjs']);
  run(['check.mjs'],/sources must match/);
});
