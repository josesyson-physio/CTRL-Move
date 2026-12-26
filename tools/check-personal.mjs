import assert from 'node:assert/strict';
import {guides,papers} from '../src/data/guides.js';
import {topicIndex,revision} from '../src/data/topicIndex.js';
import {breaks,personalPause} from '../src/lib/pocket.js';
assert.match(revision,/^[0-9a-f]{40}$/);
assert.equal(new Set(guides.map(g=>g.id)).size,guides.length);
assert.equal(guides.length,24);
for(const g of guides){
  assert.equal(g.steps.length,3);
  assert(g.limit && g.why && g.refs.length);
  assert(topicIndex[g.topic]?.[1]>0);
  for(const key of g.refs)assert.equal(new URL(papers[key][1]).protocol,'https:');
}
breaks.forEach((b,i)=>{
  assert.equal(guides[i].session,i);
  assert.equal(guides[i].group,'Move');
  assert(b.seconds>0 && b.cue);
});
assert(personalPause({redFlags:{answers:{sudden:true}}}).paused);
assert(personalPause({discomfortPause:true}).paused);
assert(!personalPause({}).paused);
console.log(guides.length,'guides,',Object.keys(topicIndex).length,'topic IDs,',breaks.length,'timers,',Object.keys(papers).length,'references');
