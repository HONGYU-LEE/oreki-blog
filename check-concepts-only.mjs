// For edits explicitly limited to adding cards to an existing article.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const [before,after]=process.argv.slice(2);
assert(before&&after,'Usage: node check-concepts-only.mjs BEFORE.html AFTER.html');
const original=readFileSync(before,'utf8'),changed=readFileSync(after,'utf8');
if(original!==changed){
  const block=changed.match(/<!-- concepts (\[[\s\S]*?\]) -->\r?\n/);
  assert(block,'Missing concept block');
  let restored=changed.replace(block[0],'');
  for(const {target} of JSON.parse(block[1])){
    assert(/^[\w-]+$/.test(target),'Invalid concept target');
    const attrs=' id="'+target+'" class="concept-target"';
    restored=restored
      .replace(new RegExp('<span'+attrs+'>([^<]+)</span>'),'$1')
      .replace(attrs,'')
      .replace('<figure class="diagram-box concept-target" id="'+target+'">','<figure class="diagram-box">');
  }
  assert(restored===original,after+': changes outside new cards and target markers');
}
console.log(after+': original text and markup preserved');
