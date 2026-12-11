import test from 'node:test';
import assert from 'node:assert/strict';
import {callbackChance,callbackQueueAfter,emptyCallbackQueue,readCallbackQueue,rememberCallbacks} from '../dist/callback-queue.mjs';
import {linkedTicket,linkedUpdate,nextLinkedTicket} from '../dist/ticket-chains.mjs';
import {playable,restoreRun,movesOf} from '../dist/viral-runs.mjs';
import {currentTicket,resolve,resolveTestRoll} from '../dist/engine.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';
import {readDesk,writeDesk,packSave,unpackSave,sameShift} from '../dist/shift-saves.mjs';
import {formattedShiftCode,readShiftCode} from '../dist/probation.mjs';
import {localSetting} from '../dist/office-clock.mjs';

const firstSeed='000000000001',nextSeed='000000000004';
const full=(seed=firstSeed,other={})=>playable({mode:'full',seed,rules:2,wild:true,queue:true,...other});
const p=(id,wait=0)=>({id,wait,move:'careful',result:'closed'});
function play(run,count=10){
 for(let i=0;i<count&&!run.ended&&currentTicket(run);i++)run=resolve(run,'careful');
 return run;
}

test('chance starts low, rises on eligible misses, and dealing a callback resets it even on a failed roll',()=>{
 assert.deepEqual(Array.from({length:8},(_,i)=>Math.round(callbackChance(i)*100)),[8,18,28,38,48,58,68,68]);
 let run=full(nextSeed);
 assert.equal(callbackQueueAfter(run).pending.length,0);
 run=play(run,1);
 const first=nextLinkedTicket(run.entries[0].id);
 assert.equal(callbackQueueAfter(run).pending.find(x=>x.id===first).wait,2);
 run=play(run,1);
 assert.equal(callbackQueueAfter(run).pending.find(x=>x.id===first).wait,1);
 run=play(run,1);
 assert.equal(callbackQueueAfter(run).pending.find(x=>x.id===first).wait,0);
 assert.equal(callbackQueueAfter(run).misses,0);
 run=play(run,1);
 assert.equal(callbackQueueAfter(run).misses,1);
 while(!linkedTicket(currentTicket(run).id))run=play(run,1);
 const id=currentTicket(run).id;
 assert.ok(callbackQueueAfter(run).misses>0);
 run=resolveTestRoll(run,'bold',false,1);
 assert.equal(callbackQueueAfter(run).misses,0);
 assert.ok(!callbackQueueAfter(run).pending.some(row=>row.id===id));
});
test('unfinished callbacks keep their prior response across days and never depend on a server',()=>{
 const memory=new Map(),storage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)??null};
 const first=play(full(firstSeed,{queueOwned:true,setting:localSetting(new Date(2026,11,11,15))}));
 const state=rememberCallbacks(emptyCallbackQueue(),first);
 assert.ok(state.pending.length>0);
 writeDesk(storage,new Map([['full',{run:first,phase:'ticket'}]]),'full',state);
 const saved=readDesk(storage);
 assert.deepEqual(saved.office,state);
 const second=full(nextSeed,{queueOwned:true,carry:saved.office,setting:localSetting(new Date(2026,11,12,9))});
 assert.notEqual(first.config.setting,second.config.setting);
 const ticket=currentTicket(second);
 assert.ok(state.pending.some(p=>p.id===ticket.id));
 const history=linkedUpdate(second,ticket);
 assert.equal(history.label,'From a previous shift');
 assert.equal(history.previousTitle,first.entries.find(e=>e.id===ticket.previousId).title);
 assert.equal(history.previousAction,first.entries.find(e=>e.id===ticket.previousId).action);
 assert.deepEqual(unpackSave(packSave({run:second,phase:'ticket'})).run,second);
 assert.equal(formattedShiftCode(second),'P5-'+nextSeed);
 assert.equal(readShiftCode('P5-'+nextSeed).queue,true);
});
test('exact links carry the initial queue and not permission to touch a recipient’s own office queue',()=>{
 const start=full(nextSeed,{queueOwned:true,carry:{misses:5,pending:[p('c-d1-1-2'),p('c-d6-1-2',2)]}});
 const localResult=play(start,4),wire=decodeChallenge(encodeChallenge({...start.config,moves:movesOf(localResult)}));
 assert.equal(wire.queueOwned,undefined);
 assert.deepEqual(wire.carry,start.config.carry);
 const replay=restoreRun({config:wire,seed:nextSeed,moves:wire.moves});
 assert.deepEqual(replay.deck,localResult.deck);
 assert.deepEqual(replay.entries,localResult.entries);
 assert.ok(sameShift(replay,localResult));
 const existing={misses:2,pending:[p('c-d1-3-2')]};
 assert.equal(rememberCallbacks(existing,replay),existing);
 assert.equal(rememberCallbacks(existing,localResult,{testing:true}),existing);
 assert.throws(()=>readCallbackQueue({misses:0,pending:[p('c-d1-1-2'),p('c-d1-1-3')]}));
 assert.throws(()=>encodeChallenge({...start.config,carry:{misses:8,pending:[]}}));
 assert.throws(()=>encodeChallenge({seed:nextSeed,mode:'full',rules:2,wild:true,queue:true,chains:true}));
});
test('office queues stay bounded, preserve delays, and never add a roll or duplicate a card',()=>{
 let carry=emptyCallbackQueue(),sawDayWithCarry=false,callbacks=0;
 for(let i=0;i<1200;i++){
  const seed=i.toString(16).padStart(12,'0').toUpperCase(),run=full(seed,{carry});
  assert.equal(run.deck.length,10);
  assert.equal(new Set(run.deck).size,10);
  const linked=run.deck.map(linkedTicket);
  for(let j=0;j<linked.length;j++){
   if(!linked[j])continue;
   callbacks++;
   const prev=run.deck.indexOf(linked[j].previousId);
   assert.ok(prev<0||j-prev>=3);
   if(prev<0){assert.ok(carry.pending.some(p=>p.id===linked[j].id));sawDayWithCarry=true;}
  }
  carry=callbackQueueAfter(play(run));
  assert.ok(carry.pending.length<=8);
 }
 assert.ok(sawDayWithCarry&&callbacks>1200);
});
