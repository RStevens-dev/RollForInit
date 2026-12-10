import test from 'node:test';
import assert from 'node:assert/strict';
import {bank,allTickets,currentTicket,resolve,seededFace} from '../dist/engine.mjs';
import {dailySeed,fridaySeed,decodeChallenge,encodeChallenge} from '../dist/challenge.mjs';
import {playable,done,movesOf,restoreRun,resultFor} from '../dist/viral-runs.mjs';
import {packs} from '../dist/viral-content.mjs';
test('trial, full, daily, Friday, packs and custom decks are deterministic and resumable',()=>{
 const forms=[{seed:dailySeed(),mode:'daily'},{seed:fridaySeed(),mode:'friday'},{mode:'trial'},{mode:'full'},
  ...packs.map(x=>({mode:'pack',pack:x.id})),{mode:'custom',tickets:['retail-1','d1-3','game-night-4'],title:'New shift',intro:'Clock in'}];
 assert.equal(bank.length,100);assert.equal(new Set(allTickets.map(x=>x.id)).size,118);
 for(const form of forms){
  let run=playable(form);
  const c=decodeChallenge(encodeChallenge(run.config));const fresh=playable(c);
  assert.deepEqual(run.deck,fresh.deck);
  while(!done(run)){assert.ok(currentTicket(run));run=resolve(run,'careful');}
  assert.ok(resultFor(run).title);
  assert.deepEqual(run,restoreRun({seed:run.seed,config:c,moves:movesOf(run)}));
  assert.deepEqual(run.entries.map(e=>e.face),run.deck.map((_,i)=>seededFace(run.seed,i)));
 }
 assert.deepEqual(playable({mode:'trial'}).deck,['d1-1']);
 assert.throws(()=>playable({mode:'custom',tickets:['d1-1','d1-1','d1-2']}));
});
test('poll replies can distinguish independent votes for the same choice',()=>{
 const c={mode:'trial',seed:'AABBCCDDEEFF',scene:0,vote:'careful',ballot:'112233445566'};
 assert.equal(decodeChallenge(encodeChallenge(c)).ballot,c.ballot);
 assert.notEqual(encodeChallenge(c),encodeChallenge({...c,ballot:'112233445567'}));
});

test('all entry pages omit retired controls and unavailable video is detectable',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {canMakeClip}=await import('../dist/share-media.mjs');
 for(const path of ['index.html','trial/index.html','challenge/index.html']){
  const html=await readFile(new URL('../dist/'+path,import.meta.url),'utf8');
  assert.doesNotMatch(html,/id="(?:packs|submitStory|shareMetrics)"/);
  assert.match(html,/id="trial"/);
 }
 assert.equal(canMakeClip(),false);
});
