import test from 'node:test';
import assert from 'node:assert/strict';
import {fridaySetting,localSetting,officeContext,timeAwareBrief} from '../dist/office-clock.mjs';
import {wildcardChoice,wildcardPlan,wildFollowUp} from '../dist/wild-tickets.mjs';
import {sceneFollowUp,lastTicketPayoff} from '../dist/shift-finale.mjs';
import {approaches,currentTicket,resolve,resolveTestRoll,route,seededFace} from '../dist/engine.mjs';
import {playable,restoreRun,movesOf,resultFor} from '../dist/viral-runs.mjs';
import {formattedShiftCode,readShiftCode} from '../dist/probation.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';
import {packSave,unpackSave,sameShift} from '../dist/shift-saves.mjs';

const seed='00000000836F';
const sample=Array.from({length:300},(_,i)=>i.toString(16).padStart(12,'0').toUpperCase());
test('fresh scenes read the local weekday and hour, with 35 distinct labels and no location data',()=>{
 const ticket={id:'d1-1',desk:'Copy room'};
 const scenes=new Set();
 for(let day=0;day<7;day++)for(const hour of [2,8,12,15,18]){
  const setting=localSetting(new Date(2026,11,6+day,hour));
  const {label,line}=officeContext({setting},ticket);
  assert.ok(label&&line);scenes.add(label);
 }
 assert.equal(scenes.size,35);
 const monday=localSetting(new Date(2026,11,7,8));
 assert.equal(officeContext({setting:monday},ticket).label,'Monday · morning');
 assert.match(officeContext({setting:monday},ticket,1).line,/morning print queue/);
 assert.match(officeContext({setting:localSetting(new Date(2026,11,13,22))},ticket).line,/skeleton crew/);
 assert.equal(officeContext({mode:'friday',setting:fridaySetting},ticket).label,'Friday · 4:57 p.m.');
 assert.equal(localSetting(new Date(2026,11,13,23)),0);
 assert.equal(timeAwareBrief({mode:'trial',setting:monday},ticket,'It’s 4:57. One signed page.'),'One signed page.');
 assert.equal(timeAwareBrief({mode:'trial'},ticket,'It’s 4:57. One signed page.'),'It’s 4:57. One signed page.');
 const run=playable({mode:'full',seed,rules:2,setting:monday});
 const shared=decodeChallenge(encodeChallenge(run.config));
 assert.equal(unpackSave(packSave({run,phase:'ticket'})).run.config.setting,monday);
 assert.equal(shared.setting,monday);
 assert.deepEqual(playable(shared).deck,route(seed));
 assert.equal(sameShift(run,playable({...shared,setting:0})),false);
 assert.equal(sameShift(run,playable(readShiftCode('P2-'+seed))),true);
 assert.equal(decodeChallenge(encodeChallenge({...run.config,setting:0})).setting,0);
 for(const setting of [35,-1,1.5,'12']){
  assert.throws(()=>encodeChallenge({...run.config,setting}));
  assert.throws(()=>playable({...run.config,setting}));
 }
});

test('P3 is reproducible, keeps one roll per slot, and varies the ticket and callback delay',()=>{
 const ids=new Set(),slots=new Set(),delays=new Set();let empty=0;
 for(const seed of sample){
  const plan=wildcardPlan(seed);
  const p3=playable(readShiftCode('P3-'+seed));
  const p2=playable(readShiftCode('P2-'+seed));
  assert.equal(formattedShiftCode(p3),'P3-'+seed);
  assert.equal(formattedShiftCode(p2),'P2-'+seed);
  assert.deepEqual(p2.deck,route(seed));
  assert.equal(p3.deck.length,10);
  if(!plan){empty++;assert.deepEqual(p3.deck,p2.deck);continue;}
  ids.add(plan.id);slots.add(plan.at);delays.add(plan.delay);
  assert.equal(p3.deck[plan.at],plan.id);
  assert.equal(p3.deck.filter((id,index)=>id!==p2.deck[index]).length,1);
  assert.deepEqual(playable(decodeChallenge(encodeChallenge(p3.config))),p3);
  assert.equal(plan.followAt,plan.at+plan.delay);
 }
 assert.ok(empty>65&&empty<180);
 assert.equal(ids.size,5);
 assert.deepEqual([...slots].sort(),[1,2,3,4]);
 assert.deepEqual([...delays].sort(),[2,3,4]);
 assert.throws(()=>encodeChallenge({seed,mode:'daily',rules:2,wild:true}));
 assert.throws(()=>playable({seed,rules:2,wild:false}));
});

test('wild choices have distinct outcomes and return exactly once on the seeded later briefing',()=>{
 const seed=sample.find(s=>wildcardPlan(s)&&!Array.from({length:10},(_,i)=>seededFace(s,i)).includes(1));
 const plan=wildcardPlan(seed),lines=new Set();
 for(const a of approaches){
  let run=playable(readShiftCode('P3-'+seed));
  while(run.entries.length<plan.at)run=resolve(run,'careful');
  const ticket=currentTicket(run),choice=wildcardChoice(ticket,a.id);
  assert.ok(choice.action&&choice.hint);
  assert.equal(wildFollowUp(run),null);
  const lucky=resolveTestRoll(run,a.id,false,20).entries.at(-1);
  const unlucky=resolveTestRoll(run,a.id,false,1).entries.at(-1);
  assert.notEqual(lucky.summary,unlucky.summary);
  run=resolve(run,a.id);
  assert.equal(run.entries.at(-1).action,choice.action);
  while(run.entries.length<plan.followAt){assert.equal(wildFollowUp(run),null);run=resolve(run,'careful');}
  const follow=sceneFollowUp(run);
  assert.match(follow.label,/Not an IT ticket/);
  lines.add(follow.line);
  const receipt=decodeChallenge(encodeChallenge({...run.config,moves:movesOf(run)}));
  assert.deepEqual(sceneFollowUp(restoreRun({seed,config:receipt,moves:receipt.moves})),follow);
  assert.equal(wildFollowUp(resolve(run,'careful')),null);
 }
 assert.equal(lines.size,3);
});

test('the 4:57 payoff recognizes choices even if both closed the same ticket',()=>{
 const outcomes=[];
 for(const move of ['careful','bold','handoff']){
  let run=playable(readShiftCode('P2-'+seed));
  for(let i=0;i<9;i++){assert.equal(lastTicketPayoff(run),null);run=resolve(run,i===3?move:'careful');}
  assert.equal(run.entries[3].id,'d6-1');
  const payoff=lastTicketPayoff(run);
  assert.match(payoff.review,new RegExp(run.entries[3].action,'i'));
  assert.notEqual(payoff,null);
  assert.deepEqual(lastTicketPayoff(resolve(run,'careful')),payoff);
  outcomes.push([run.entries[3].label,payoff.line]);
 }
 assert.equal(outcomes[0][0],outcomes[1][0]);
 assert.equal(new Set(outcomes.map(x=>x[1])).size,3);
 let ended=playable(readShiftCode('P2-'+seed));
 for(let i=0;i<3;i++)ended=resolveTestRoll(ended,'careful',false,1);
 assert.equal(resultFor(ended).grade,'ENDED');
 assert.equal(lastTicketPayoff(ended),null);
});

test('the team chat incident is in new Full Shifts, with a distinct callback and stable legacy and exact replays',async()=>{
 const {readShiftCode,formattedShiftCode}=await import('../dist/probation.mjs');
 const {encodeChallenge,decodeChallenge}=await import('../dist/challenge.mjs');
 const {playable,restoreRun,movesOf}=await import('../dist/viral-runs.mjs');
 const {resolveTestRoll}=await import('../dist/engine.mjs');
 const seed=Array.from({length:500},(_,i)=>(i+1).toString(16).padStart(12,'0')).find(seed=>wildcardPlan(seed,2)?.id==='wild-chat-exit');
 const plan=wildcardPlan(seed,2);
 const legacy=playable(readShiftCode('P5-'+seed));
 assert.ok(!legacy.deck.includes(plan.id));
 const run=playable(readShiftCode('P6-'+seed));
 assert.equal(run.deck.length,10);
 assert.equal(run.deck[plan.at],plan.id);
 assert.equal(formattedShiftCode(run),'P6-'+seed.toUpperCase());
 const same=playable(decodeChallenge(encodeChallenge(run.config)));
 assert.deepEqual(same.deck,run.deck);
 assert.deepEqual(restoreRun({seed:run.seed,config:run.config,moves:movesOf(run)}).deck,run.deck);
 for(const [approach,reveal] of [['careful',/return to the room/],['bold',/Not today/],['handoff',/Handled privately/]]){
  let r=run;
  for(let i=0;i<plan.followAt;i++)r=resolveTestRoll(r,i===plan.at?approach:'careful',false,20);
  assert.match(wildFollowUp(r).line,reveal);
  assert.equal(wildFollowUp(resolveTestRoll(r,'careful',false,20)),null);
 }
});
