import test from 'node:test';
import assert from 'node:assert/strict';
import {readStyleProgress,recordStyleProgress,pendingStyles,revealStyles,availableStyles} from '../dist/desk-unlocks.mjs';
const ticket=(id,closed=true)=>({id,closed});
const myShift=(n,entries)=>({seed:n.toString(16).toUpperCase().padStart(12,'0'),config:{mode:'full',queueOwned:true},entries});
test('ten non-IT closures and ten authored callback closures unlock separately across shifts',()=>{
 let p=readStyleProgress();
 for(let n=1;n<=9;n++)p=recordStyleProgress(p,myShift(n,[ticket('wild-goose'),ticket('c-d1-1-2'),ticket('d1-1')]));
 assert.deepEqual(availableStyles(p),['professional']);
 assert.deepEqual(pendingStyles(p),[]);
 assert.deepEqual(Object.values(p.closed).map(a=>a.length),[9,9]);
 p=recordStyleProgress(p,myShift(10,[ticket('wild-cake')]));
 assert.deepEqual(pendingStyles(p),['cartoon']);
 assert.deepEqual(availableStyles(p),['professional']);
 p=revealStyles(p);
 assert.deepEqual(availableStyles(p),['professional','cartoon']);
 assert.deepEqual(pendingStyles(p),[]);
 p=recordStyleProgress(p,myShift(11,[ticket('c-d1-1-3')]));
 assert.deepEqual(pendingStyles(p),['pencil']);
 assert.deepEqual(availableStyles(revealStyles(readStyleProgress(JSON.parse(JSON.stringify(p))))),['professional','cartoon','pencil']);
});
test('retrying saves, handoffs, shared runs, cosmetic callback lines, and test rolls do not count twice or qualify',()=>{
 const initial=readStyleProgress();
 const run=myShift(7,[ticket('wild-goose',false),ticket('c-d1-1-2',false),{id:'d1-1',closed:true,deskPlay:{debt:'mug'}}]);
 assert.equal(recordStyleProgress(initial,run),initial);
 const qualified=myShift(7,[ticket('wild-goose'),ticket('c-d1-1-2')]);
 assert.equal(recordStyleProgress(initial,qualified,{testing:true}),initial);
 for(const config of [{mode:'full'},{mode:'trial',queueOwned:true},{mode:'daily',queueOwned:true}]){
  assert.equal(recordStyleProgress(initial,{...qualified,config}),initial);
 }
 const p=recordStyleProgress(initial,qualified);
 assert.equal(recordStyleProgress(p,qualified),p);
 assert.deepEqual(Object.values(p.closed).map(a=>a.length),[1,1]);
});
test('bad storage cannot reveal a locked desk; counters are capped',()=>{
 let p=readStyleProgress({closed:{cartoon:['bad','bad']},revealed:['cartoon','professional']});
 assert.deepEqual(availableStyles(p),['professional']);
 for(let n=1;n<=14;n++)p=recordStyleProgress(p,myShift(n,[ticket('wild-goose')]));
 assert.equal(p.closed.cartoon.length,10);
});
