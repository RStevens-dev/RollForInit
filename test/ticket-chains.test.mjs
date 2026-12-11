import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {validateChains} from '../scripts/compile-chains.mjs';
import {catalog} from '../dist/chains/catalog-v1.mjs';
import {linkedTicket,linkedChoices,linkedUpdate} from '../dist/ticket-chains.mjs';
import {wildcardPlan} from '../dist/wild-tickets.mjs';
import {currentTicket,resolve,resolveTestRoll,route,seededFace} from '../dist/engine.mjs';
import {readShiftCode,formattedShiftCode} from '../dist/probation.mjs';
import {playable,movesOf,restoreRun,resultFor} from '../dist/viral-runs.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';
import {packSave,unpackSave,sameShift} from '../dist/shift-saves.mjs';

const seed='00000000007D';
const fromCode=(code='P4-')=>playable(readShiftCode(code+seed));
test('catalog is aligned with its editable JSON and reaches every promised depth',()=>{
 const raw=JSON.parse(readFileSync(new URL('../catalog/chains-v1.json',import.meta.url)));
 assert.deepEqual(raw,catalog);
 assert.deepEqual(validateChains(raw),{roots:100,followUps:196,depths:[100,50,25,12,6,3]});
 const broken=structuredClone(raw);broken.chains[0].chapters[0].previousId=broken.chains[0].chapters[0].id;
 assert.throws(()=>validateChains(broken),/broken or circular/);
 assert.throws(()=>validateChains({...raw,chains:raw.chains.slice(1)}),/Too few chains/);
});

test('P4 deals every root across seeded runs, keeps one-offs, and preserves the wild ticket and update slot',()=>{
 const roots=new Set(),depths=new Set(),gaps=new Set();
 for(let i=0;i<8000;i++){
  const seed=i.toString(16).padStart(12,'0').toUpperCase();
  const p4=playable({seed,rules:2,wild:true,chains:true});
  const chain=p4.deck.map(linkedTicket).filter(Boolean);
  roots.add(chain[0].rootId);depths.add(chain.length+1);
  assert.equal(new Set(p4.deck).size,10);
  assert.ok(p4.deck.length-chain.length-1-Number(p4.deck.some(id=>id.startsWith('wild-')))>=2);
  for(const chapter of chain){
   const prev=p4.deck.indexOf(chapter.previousId),slot=p4.deck.indexOf(chapter.id);
   assert.ok(prev>=0&&slot>prev&&slot-prev<=3);gaps.add(slot-prev);
  }
  const wild=wildcardPlan(seed);
  if(wild){
   assert.equal(p4.deck[wild.at],wild.id);
   assert.equal(linkedTicket(p4.deck[wild.followAt]),undefined);
  }
 }
 assert.equal(roots.size,100);
 assert.deepEqual([...depths].sort(),[2,3,4,5,6,7]);
 assert.deepEqual([...gaps].sort(),[1,2,3]);
});
test('a chapter is a playable ticket, acknowledges the actual earlier choice, and replays exactly',()=>{
 const reminders=new Set();
 for(const earlierChoice of ['careful','bold','handoff']){
  let run=fromCode();
  assert.equal(formattedShiftCode(run),'P4-'+seed);
  for(let i=0;i<3;i++)run=resolve(run,i===2?earlierChoice:'careful');
  const chapter=currentTicket(run);
  assert.equal(chapter.title,'Someone printed the reply-all thread');
  const linked=linkedUpdate(run,chapter);
  reminders.add(linked.line);
  assert.equal(linked.previousTitle,'The reply-all storm');
  assert.equal(linked.previousAction,run.entries[2].action);
  const resumed=unpackSave(packSave({run,phase:'ticket',move:'handoff'}));
  assert.deepEqual(linkedUpdate(resumed.run,currentTicket(resumed.run)),linked);
  const config=decodeChallenge(encodeChallenge({...run.config,moves:movesOf(run),scene:3,vote:'handoff'}));
  assert.equal(config.chains,true);
  assert.deepEqual(restoreRun({config,seed,moves:config.moves}).deck,run.deck);
  const next=resolve(run,'handoff');
  assert.equal(next.entries.at(-1).action,linkedChoices(chapter,'handoff').action);
  assert.equal(next.entries.at(-1).face,seededFace(seed,3));
 }
 assert.equal(reminders.size,3);
});
test('earlier codes, early probation exits, and stateless review stay compatible',()=>{
 assert.deepEqual(fromCode('').deck,route(seed));
 assert.deepEqual(fromCode('P2-').deck,route(seed));
 assert.deepEqual(fromCode('P3-').deck,['d1-4','d5-3','d6-1','d4-1','wild-mascot','d7-8','d7-6','d5-7','d8-4','d8-1']);
 assert.equal(sameShift(fromCode('P3-'),fromCode()),false);
 assert.throws(()=>playable({seed,rules:2,chains:true}));
 assert.throws(()=>encodeChallenge({mode:'full',seed,rules:2,chains:true}));
 let ended=fromCode();
 for(let i=0;i<3;i++)ended=resolveTestRoll(ended,'careful',false,1);
 assert.equal(resultFor(ended).grade,'ENDED');
 assert.equal(currentTicket(ended),undefined);
 let complete=fromCode();
 for(let i=0;i<10;i++)complete=resolve(complete,'careful');
 const config=decodeChallenge(encodeChallenge({...complete.config,moves:movesOf(complete)}));
 assert.deepEqual(restoreRun({config,seed,moves:config.moves}),complete);
 assert.equal(complete.entries.length,10);
});
