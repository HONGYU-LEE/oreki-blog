// For edits explicitly limited to adding cards to an existing article.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

function stripTarget(html,original,target){
  const idAttr=new RegExp(`\\sid="${target}"(?=[\\s>])`);
  const keptId=idAttr.test(original);
  if(!keptId){
    const span=new RegExp(`<span (?:id="${target}" class="concept-target"|class="concept-target" id="${target}")>([^<]+)</span>`);
    if(span.test(html))return html.replace(span,'$1');
  }
  return html.replace(/<[a-z][\w:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi,tag=>{
    if(!idAttr.test(tag)||!/\sclass="[^"]*\bconcept-target\b[^"]*"/.test(tag))return tag;
    const withoutId=keptId?tag:tag.replace(idAttr,'');
    return withoutId.replace(/\sclass="([^"]*)"/,(_,cls)=>{
      const kept=cls.split(/\s+/).filter(c=>c&&c!=='concept-target').join(' ');
      return kept?` class="${kept}"`:'';
    });
  });
}

const [before,after]=process.argv.slice(2);
assert(before&&after,'Usage: node check-concepts-only.mjs BEFORE.html AFTER.html');
const original=readFileSync(before,'utf8'),changed=readFileSync(after,'utf8');
if(original!==changed){
  const block=changed.match(/<!-- concepts (\[[\s\S]*?\]) -->\r?\n/);
  assert(block,'Missing concept block');
  let restored=changed.replace(block[0],'');
  for(const {target} of JSON.parse(block[1])){
    assert(/^[\w-]+$/.test(target),'Invalid concept target');
    restored=stripTarget(restored,original,target);
  }
  assert(restored===original,after+': changes outside new cards and target markers');
}
console.log(after+': original text and markup preserved');
