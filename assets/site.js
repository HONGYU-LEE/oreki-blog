const $=q=>document.querySelector(q);
$('#theme').onclick=()=>{
  const root=document.documentElement;
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('notes-theme',root.dataset.theme)}catch{}
};
const dialog=$('dialog'), input=dialog.querySelector('input'),results=$('#results');
function search(){
  const query=input.value.toLowerCase().trim().split(/\s+/);
  const filtered=window.notes.filter(a=>query.every(q=>[a.title,a.category,...(a.tags||[]),...(a.sources||[]),a.description,a.text].join(' ').toLowerCase().includes(q)));
  results.replaceChildren();
  for(const a of filtered){
    const link=document.createElement('a'), description=document.createElement('small');
    link.href=document.body.dataset.base+'posts/'+a.file;
    link.textContent=a.title;
    description.textContent=a.description;link.append(description);results.append(link);
  }
  if(!filtered.length){
    const p=document.createElement('p');p.textContent='没有匹配的文章，试试其他关键词。';results.append(p);
  }
}
input.oninput=search;
$('#search').onclick=()=>{input.value='';search();dialog.showModal();input.focus()};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!dialog.open&&!e.target.matches('input,textarea,select,[contenteditable]')){
    e.preventDefault();$('#search').click()
  }
  if(e.key==='Enter'&&e.target===input)results.querySelector('a')?.click();
});
const select=$('#category');
if(select){
  const source=$('#source');
  const validSources=new Set(source?[...source.options].map(option=>option.value):[]);
  const sourceLinks=[...document.querySelectorAll('.entry a[data-source]')];
  const tagBar=$('.tag-bar');
  const tagButtons=[...document.querySelectorAll('.tag-bar .tag')];
  const entryTags=[...document.querySelectorAll('.entry .tag[data-tag]')];
  const feed=$('.feed');
  const entries=[...document.querySelectorAll('.entry')];
  const sorting=$('.sort-options');
  const sortButtons=[...document.querySelectorAll('.sort-options button')];
  const emptyFeed=$('#empty-feed');
  const resetBtn=$('#reset-filter');
  const validTags=new Set(tagButtons.map(b=>b.dataset.tag).filter(Boolean));
  let activeTag='';
  let order='published';
  function compareUpdated(a,b){
    if(a.dataset.activity!==b.dataset.activity){
      return a.dataset.activity<b.dataset.activity?1:-1;
    }
    return Number(b.dataset.revised||0)-Number(a.dataset.revised||0);
  }
  function sortFeed(value){
    if(!sorting)return;
    const next=value==='updated'?'updated':'published';
    if(feed)feed.dataset.sort=next;
    if(next===order)return;
    order=next;
    // Order by latest activity date, putting same-day revisions ahead of unrevised posts,
    // while keeping original publication order for remaining ties.
    const sorted=order==='updated'
      ? [...entries].sort(compareUpdated)
      : entries;
    emptyFeed.before(...sorted);
    for(const button of sortButtons)button.setAttribute('aria-pressed',String(button.dataset.sort===order));
  }
  function syncUrl(){
    const url=new URL(location.href);
    if(select.value)url.searchParams.set('category',select.value);else url.searchParams.delete('category');
    if(source?.value)url.searchParams.set('source',source.value);else url.searchParams.delete('source');
    if(activeTag)url.searchParams.set('tag',activeTag);else url.searchParams.delete('tag');
    if(order==='updated')url.searchParams.set('sort',order);else url.searchParams.delete('sort');
    try{history.replaceState(null,'',url)}catch{}
  }
  function filter(){
    let visible=0;
    for(const card of entries){
      let tags=[];
      try{tags=JSON.parse(card.dataset.tags||'[]')}catch{}
      const catOk=!select.value||card.dataset.category===select.value;
      const tagOk=!activeTag||tags.includes(activeTag);
      const sourceOk=!source?.value||JSON.parse(card.dataset.sources||'[]').includes(source.value);
      const show=catOk&&tagOk&&sourceOk;
      card.hidden=!show;
      if(show)visible++;
    }
    for(const b of tagButtons)b.setAttribute('aria-pressed',String(b.dataset.tag===activeTag));
    for(const a of entryTags)a.dataset.active=String(!!activeTag&&a.dataset.tag===activeTag);
    for(const link of sourceLinks)link.dataset.active=String(link.dataset.source===source.value);
    if(emptyFeed)emptyFeed.hidden=visible>0;
  }
  function setTag(tag){
    activeTag=tag&&tag===activeTag?'':(validTags.has(tag)?tag:'');
    filter();
    syncUrl();
  }
  function loadFilter(){
    const params=new URL(location.href).searchParams;
    sortFeed(params.get('sort'));
    const cat=params.get('category');
    const tag=params.get('tag')||'';
    select.value=[...select.options].some(o=>o.value===cat)?cat:'';
    activeTag=validTags.has(tag)?tag:'';
    // Old bookmarks used ?tag=Cloudflare before publishers had their own filter.
    if(source){
      const name=params.get('source')??(activeTag?'':tag);
      source.value=validSources.has(name)?name:'';
      if(!activeTag&&source.value&&tag===source.value)syncUrl();
    }
    filter();
  }
  if(sorting){
    $('#latest').classList.add('visually-hidden');
    sorting.hidden=false;
    if(feed)feed.dataset.sort=order;
    for(const button of sortButtons)button.onclick=()=>{sortFeed(button.dataset.sort);syncUrl()};
  }
  select.onchange=()=>{filter();syncUrl()};
  if(source){
    source.onchange=select.onchange;
    for(const link of sourceLinks)link.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      source.value=source.value===link.dataset.source?'':link.dataset.source;
      filter();
      syncUrl();
    };
  }
  if(tagBar){
    for(const b of tagButtons)b.onclick=()=>setTag(b.dataset.tag);
  }
  for(const a of entryTags){
    a.onclick=e=>{e.preventDefault();setTag(a.dataset.tag)};
  }
  if(resetBtn){
    resetBtn.onclick=()=>{select.value='';if(source)source.value='';activeTag='';filter();syncUrl()};
  }
  loadFilter();addEventListener('pageshow',loadFilter);
}

const articleContents = $('.prose');
const outline = $('.article-toc');
if (articleContents && outline) {
  const headings = [...articleContents.querySelectorAll('h2')].filter(heading => heading.textContent.trim());
  const list = outline.querySelector('ol');
  for (const heading of headings) {
    if (!heading.id) {
      const base = heading.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
      let id = base;
      let suffix = 2;
      while (document.getElementById(id)) id = `${base}-${suffix++}`;
      heading.id = id;
    }
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent.trim();
    item.append(link);
    list.append(item);
  }
  if (headings.length) outline.hidden = false;
  if (location.hash) {
    try {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    } catch {
      // Ignore malformed fragments.
    }
  }
}

for (const root of document.querySelectorAll('.concepts')) {
  const track=root.querySelector('.concept-track');
  const [prev,next]=root.querySelectorAll('button');
  const refresh=()=>{
    root.classList.toggle("has-overflow",track.scrollWidth>track.clientWidth+2);
    prev.disabled=track.scrollLeft<2;
    next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
  };
  const shift=direction=>{
    const stride=track.firstElementChild.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({left:stride*direction,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  prev.onclick=()=>shift(-1);
  next.onclick=()=>shift(1);
  track.addEventListener('scroll',refresh,{passive:true});
  new ResizeObserver(refresh).observe(track);
  refresh();
}
