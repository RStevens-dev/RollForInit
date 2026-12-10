import test from 'node:test';
import assert from 'node:assert/strict';
import {approaches,resolve,seededFace} from '../dist/engine.mjs';
import {movesOf,playable,restoreRun} from '../dist/viral-runs.mjs';
import {printerChoice,rollMath} from '../dist/printer-trial.mjs';
const sample=face=>Array.from({length:300},(_,i)=>i.toString(16).padStart(12,'0')).find(s=>seededFace(s,0)===face);
test('all 15 trial outcomes are distinct, preserve odds, and reconstruct in a shared receipt',()=>{
 const summaries=new Set();
 for(const a of approaches){
  const target=10;
  const faces=[1,2,target-a.bonus-1,target-a.bonus+1,20];
  for(const face of faces){
   const r=playable({mode:'trial',seed:sample(face)});
   const next=resolve(r,a.id),e=next.entries[0];
   assert.equal(e.face,face);assert.equal(e.target,target);assert.equal(e.bonus,a.bonus);
   assert.equal(e.action,printerChoice(a.id).action);assert.ok(e.summary.length>30);
   assert.equal(rollMath(e),'Rolled '+face+' + '+a.bonus+' = '+(face+a.bonus)+'. Needed 10.');
   assert.deepEqual(restoreRun({seed:r.seed,config:r.config,moves:movesOf(next)}),next);
   summaries.add(e.summary);
  }
 }
 assert.equal(summaries.size,15);
});

test('every printer outcome offers the full shift without calling an open ticket closed',async()=>{
 const {trialOffer}=await import('../dist/printer-trial.mjs');
 assert.match(trialOffer({closed:true}).opening,/got its page/);
 assert.match(trialOffer({closed:false,label:'CLEAN HANDOFF'}).opening,/Mina has the ticket/);
 assert.match(trialOffer({closed:false,label:'SETBACK'}).opening,/still making demands/);
 assert.equal(trialOffer({closed:false}).action,'Clock in for the full shift');
 assert.equal(trialOffer({closed:true},{resume:true}).action,'Resume my full shift');
});
