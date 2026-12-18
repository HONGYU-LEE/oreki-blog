import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const glossary=JSON.parse(readFileSync('glossary.json','utf8'));
const hasText=s=>typeof s==='string' && s.trim().length>0;

export function renderConcepts(body,file,esc){
  const blocks=[...body.matchAll(/<!--\s*concepts\b([\s\S]*?)-->/g)];
  if(!blocks.length) return body;
  assert.equal(blocks.length,1,file+': only one concept block allowed');
  const [block,json]=blocks[0];
  let cards;
  try { cards=JSON.parse(json); }
  catch(error){ throw Error(file+': invalid concepts JSON: '+error.message); }
  assert(Array.isArray(cards)&&cards.length,file+': expected a non-empty list of concepts');
  const seen=new Set();
  const links=cards.map(({term,target,label,definition=glossary[term]})=>{
    assert(Object.hasOwn(glossary,term)&&hasText(term)&&hasText(glossary[term]),file+': unknown term '+term);
    assert(!seen.has(term),file+': duplicate term '+term);
    seen.add(term);
    assert(hasText(target)&&/^[\w-]+$/.test(target)&&hasText(label)&&hasText(definition),file+': invalid card for '+term);
    return `    <a class="concept-card" href="#${target}"><strong>${esc(term)}</strong><span>${esc(definition)}</span><small>${esc(label)}</small></a>`;
  });
  return body.replace(block,()=>`<section class="concepts" aria-label="读这篇要先懂的几个词">
  <div class="concept-bar">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7"/></svg>
    <strong>读这篇要先懂的几个词</strong><span class="concept-count">${links.length} 个</span>
    <button type="button" aria-label="上一组概念" aria-controls="concept-list" disabled>‹</button>
    <button type="button" aria-label="下一组概念" aria-controls="concept-list">›</button>
  </div>
  <div class="concept-track" id="concept-list">
${links.join('\n')}
  </div>
</section>`);
}
