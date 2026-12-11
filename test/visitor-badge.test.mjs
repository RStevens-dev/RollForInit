import test from 'node:test';
import assert from 'node:assert/strict';
import {playable,restoreRun,movesOf} from '../dist/viral-runs.mjs';
import {resolve} from '../dist/engine.mjs';
import {slotFor,sameShift,readDesk,writeDesk} from '../dist/shift-saves.mjs';
import {currentRules} from '../dist/probation.mjs';
import {visitorBadgeKey,awardVisitorBadge,badgeReturned,badgeReturnMatches,retireTrialOffer,readVisitorBadge,recordBadgeRoll} from '../dist/visitor-badge.mjs';

const seed='ABCDEF123456';
const trial=options=>playable({seed,mode:'trial',rules:currentRules,...options});
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};

test('the interview is awarded for finishing, even on a natural 1; replays and tests cannot earn it',()=>{
 assert.equal(awardVisitorBadge(null,trial()),null);
 let run;
 for(let i=0;i<100;i++){
  run=resolve(trial({seed:i.toString(16).padStart(12,'0')}),'careful');
  if(run.entries[0].face===1)break;
 }
 assert.equal(run.entries[0].face,1);
 const badge=awardVisitorBadge(null,run);
 assert.deepEqual(badge,{tickets:[]});
 assert.equal(awardVisitorBadge(badge,run),badge);
 assert.equal(awardVisitorBadge(null,run,{testing:true}),null);
 const replay=resolve(trial({trialReplay:true}),'careful');
 assert.equal(awardVisitorBadge(null,replay),null);
 assert.equal(retireTrialOffer({run,phase:'result'}),false);
 assert.equal(retireTrialOffer({run,phase:'ticket'}),true);
});
test('shared trial has its own save slot and cannot replace the original interview',()=>{
 const s=storage(),run=resolve(trial(),'careful'),replay=resolve(trial({trialReplay:true}),'careful');
 assert.equal(sameShift(run,replay),false);
 assert.equal(slotFor(run),'trial');
 assert.equal(slotFor(replay),'trial-replay');
 writeDesk(s,new Map([['trial',{run,phase:'ticket'}],['trial-replay',{run:replay,phase:'ticket'}]]),'trial-replay');
 const slots=readDesk(s).slots;
 assert.equal(slots.size,2);
 assert.deepEqual(readVisitorBadge(s,slots.get('trial')),{tickets:[]});
 assert.equal(readVisitorBadge(s,slots.get('trial-replay')),null);
});
test('the badge comes due once after fifteen personal tickets, across shifts and reload',()=>{
 const s=storage();
 let badge=awardVisitorBadge(null,resolve(trial(),'handoff'));
 const full=otherSeed=>playable({seed:otherSeed,rules:currentRules,wild:true,queue:true,queueOwned:true});
 let run=full(seed),retirement;
 for(let i=0;i<16;i++){
  if(i===8)run=full('ABCDEF123457');
  run=resolve(run,'careful');
  assert.equal(recordBadgeRoll(badge,run,{testing:true}),badge);
  const shared=restoreRun({seed:run.seed,config:{...run.config,queueOwned:undefined},moves:movesOf(run)});
  assert.equal(recordBadgeRoll(badge,shared),badge);
  badge=recordBadgeRoll(badge,run);
  s.setItem(visitorBadgeKey,JSON.stringify(badge));
  badge=readVisitorBadge(s);
  assert.equal(badge.tickets.length,Math.min(15,i+1));
  assert.equal(recordBadgeRoll(badge,run),badge);
  assert.equal(badgeReturnMatches(badge,run),i===14);
  assert.equal(badgeReturnMatches(badge,run,{testing:true}),false);
  if(i===14)retirement=restoreRun({seed:run.seed,config:run.config,moves:movesOf(run)});
 }
 assert.equal(badgeReturned(badge),true);
 assert.equal(badgeReturnMatches(badge,retirement),true);
 assert.equal(awardVisitorBadge(badge,resolve(trial(),'careful')),badge);
});

test('the active badge is an inspectable prop outside the desk limit, while its receipt stays in the Desk list',async()=>{
 const {readFileSync}=await import('node:fs');
 const game=readFileSync(new URL('../dist/game.mjs',import.meta.url),'utf8');
 assert.match(game,/if\(!badge\|\|physical&&badgeReturned\(badge\)\)return '';/);
 assert.match(game,/row\+badgeDeskButton\(currentVisitorBadge\(\),true\)\+\(props/);
 assert.match(game,/!item\?badgeDeskButton\(currentVisitorBadge\(\)\):''\)\+held/);
 assert.match(game,/case 'visitorBadge':return showVisitorBadge\(\)/);
});
