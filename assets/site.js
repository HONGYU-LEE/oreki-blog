const $=q=>document.querySelector(q);
$('#theme').onclick=()=>{
  const root=document.documentElement;
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('notes-theme',root.dataset.theme)}catch{}
};
const dialog=$('dialog'), input=dialog.querySelector('input'),results=$('#results');
function search(){
  const query=input.value.toLowerCase().trim().split(/\s+/);
  const filtered=window.notes.filter(a=>query.every(q=>[a.title,a.category,a.description,a.text].join(' ').toLowerCase().includes(q)));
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
  function filter(){
    document.querySelectorAll('.entry').forEach(card=>card.hidden=!!select.value&&card.dataset.category!==select.value);
  }
  function loadFilter(){
    const cat=new URL(location.href).searchParams.get('category');
    select.value=[...select.options].some(o=>o.value===cat)?cat:'';
    filter();
  }
  select.onchange=()=>{
    filter();
    const url=new URL(location.href);
    if(select.value)url.searchParams.set('category',select.value);else url.searchParams.delete('category');
    try{history.replaceState(null,'',url)}catch{}
  };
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
