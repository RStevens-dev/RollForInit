import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanDesk,offerFor,effects,settleDesk,dueDebt,acceptItem,deskModifiers,deskLimit} from '../dist/keepsakes.mjs';
import {resolve,resolveTestRoll,currentTicket} from '../dist/engine.mjs';
import {playable,restoreRun,movesOf} from '../dist/viral-runs.mjs';
import {currentRules} from '../dist/probation.mjs';
const config={seed:'000000000004',mode:'full',rules:currentRules,wild:true,queue:true,queueOwned:true,keepsakes:true};
test('keepsake eligibility is limited to new personal Full Shifts',()=>{
 const run=playable(config),shared=playable({...config,queueOwned:undefined});
 assert.ok(offerFor(currentTicket(run),0,run,cleanDesk()));
 assert.equal(effects(cleanDesk({held:['key']}),shared,'bold','key'),null);
 assert.equal(offerFor(currentTicket(shared),0,shared,cleanDesk()),'');
 assert.equal(playable({...config,keepsakes:undefined}).config.keepsakes,undefined);
});
test('earn a temporary perk, consume it only on an eligible move, and never duplicate a prop',()=>{
 const run=playable(config);
 let bag=settleDesk(cleanDesk(),null,'clip');
 assert.deepEqual(bag.held,['clip']);assert.deepEqual(bag.seen,['clip']);
 assert.equal(acceptItem(bag,'clip'),bag);
 assert.equal(effects(bag,run,'bold',null),null);
 bag=settleDesk(bag,null,'');assert.equal(bag.perk.left,2);
 assert.deepEqual(effects(bag,run,'careful',null),{perk:'clip'});
 assert.equal(settleDesk(bag,{perk:'clip'},'').perk,null);
 assert.equal(deskLimit,6);
});
test('catch is delayed for two intervening tickets and is consumed once',()=>{
 const run=playable(config),bag=cleanDesk({held:['mug']});
 const use=effects(bag,run,'bold','mug');
 let after=settleDesk(bag,use,'');
 assert.deepEqual(after.held,[]);assert.equal(dueDebt(after),undefined);
 after=settleDesk(after,null,'');assert.equal(dueDebt(after),undefined);
 after=settleDesk(after,null,'');assert.equal(dueDebt(after),'mug');
 assert.equal(dueDebt(settleDesk(after,{debt:'mug'},'')),undefined);
});
test('sacrifices do not change natural faces or probation, and saved results reconstruct',()=>{
 const run=playable(config);
 const one=resolveTestRoll(run,'bold',false,1,{spent:'key',debt:'mug'});
 assert.equal(one.strikes,1);assert.equal(one.entries[0].bonus,0);
 const twenty=resolveTestRoll(one,'bold',false,20,{spent:'key'});
 assert.equal(twenty.strikes,0);assert.equal(twenty.entries[1].face,20);
 assert.equal(deskModifiers({spent:'key'},10,'bold').bonus,4);
 const entry=resolve(run,'bold',false,{spent:'key'});
 assert.deepEqual(restoreRun({seed:entry.seed,config:entry.config,moves:movesOf(entry)}),entry);
 assert.equal(effects(cleanDesk({held:['clip']}),entry,'careful','clip'),null);
});

test('every existing keepsake has its own art in each style and story beats',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {items,deskStyles}=await import('../dist/keepsakes.mjs');
 assert.deepEqual(Object.keys(items),['mug','clip','key']);
 for(const [id,item] of Object.entries(items)){
  for(const field of ['earned','story','spent','filed'])assert.ok(item[field].length>30);
  for(const style of deskStyles){
   const image=await readFile(new URL('../dist/desk-art/'+style+'-'+id+'-relic.webp',import.meta.url));
   assert.equal(image.subarray(8,12).toString(),'WEBP');
  }
 }
});
