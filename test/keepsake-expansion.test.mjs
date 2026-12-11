import test from 'node:test';
import assert from 'node:assert/strict';
import {items,cleanDesk,offerFor,acceptItem,effects,deskModifiers,dueDebt,settleDesk} from '../dist/keepsakes.mjs';
import {readFileSync} from 'node:fs';
import {keepsakeIllustration,keepsakeSprite} from '../dist/keepsake-illustrations.mjs';
import {playable} from '../dist/viral-runs.mjs';
import {currentTicket,resolveTestRoll} from '../dist/engine.mjs';
const config={seed:'000000000004',rules:2,mode:'full',wild:true,queue:true,queueOwned:true,keepsakes:true};
test('all forty keepsakes have stable names and unique accessibly-decorative art across styles',()=>{
 assert.equal(Object.keys(items).length,40);
 assert.equal(Object.values(items).filter(i=>i.catch).length,8);
 assert.equal(new Set(Object.values(items).map(i=>i.name)).size,40);
 for(const style of ['professional','cartoon','pencil']){
  const art=[];
  for(const [id,item] of Object.entries(items)){
   assert.ok(item.filed&&item.spent&&item.story);
   const img=keepsakeIllustration(id,style);
   assert.match(img,/<svg.*aria-hidden=/s);assert.ok(!/<script|<foreignObject|\bonload\s*=/i.test(img));art.push(img);
  }
  art.push(keepsakeIllustration('visitor-badge',style));
  assert.equal(new Set(art).size,41);
  for(const id of [...Object.keys(items),'visitor-badge']){
   const tile=keepsakeSprite(id,style);
   assert.ok(tile.x>=0&&tile.y>=0&&tile.x+tile.size<=tile.width&&tile.y+tile.size<=tile.height);
   const data=readFileSync(tile.url);
   assert.equal(data.toString('ascii',8,12),'WEBP');
  }

 }
});
test('all forty keepsakes are reachable in the seeded rotating pool without farming',()=>{
 const found=new Set(['mug']),desk=cleanDesk({seen:['mug']});
 for(let i=1;i<250&&found.size<40;i++){
  let run=playable({...config,seed:i.toString(16).toUpperCase().padStart(12,'0')});
  while(run.entries.length<run.deck.length){
   const t=currentTicket(run),id=offerFor(t,run.entries.length,run,desk);
   if(id)found.add(id);
   run=resolveTestRoll(run,'careful',false,20);
  }
 }
 assert.equal(found.size,40,'Missing: '+Object.keys(items).filter(id=>!found.has(id)).join(', '));
});
test('six-slot swaps preserve historical provenance; extra catches and perks keep natural results intact',()=>{
 const extra=Object.keys(items).find(id=>items[id].catch&&!['mug','key'].includes(id)),owned=Object.keys(items).filter(id=>id!==extra).slice(0,6);
 let desk=cleanDesk({held:owned,seen:owned});
 assert.equal(acceptItem(desk,extra),desk);
 const origin={title:'The demo went dark',lead:'Beck'};
 desk=acceptItem(desk,extra,owned[0],origin);
 assert.equal(desk.held.length,6);assert.ok(desk.seen.includes(owned[0]));
 assert.deepEqual(cleanDesk(desk).origins[extra],origin);
 const run=playable(config),move=['careful','bold','handoff'].includes(items[extra].kind)?items[extra].kind:'careful';
 const play=effects(desk,run,move,extra);
 assert.equal(play.spent,extra);
 for(const face of [1,20])assert.deepEqual(deskModifiers(play,face,move),{bonus:0,relief:0,trustBonus:0,audit:0});
 desk=settleDesk(desk,play,'');desk=settleDesk(desk,null,'');assert.equal(dueDebt(desk),undefined);
 desk=settleDesk(desk,null,'');assert.equal(dueDebt(cleanDesk(desk)),extra);
});
