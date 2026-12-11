import test from 'node:test';
import assert from 'node:assert/strict';
import {recordDiceProgress,readDiceProgress,shouldDealGalaxy,availableDice,revealDice,diceGalleryStatus,diceReviewAwards} from '../dist/dice-unlocks.mjs';
import {galaxyTicketId} from '../dist/galaxy-ticket.mjs';
import {playable,restoreRun,movesOf} from '../dist/viral-runs.mjs';
import {resolve,resolveTestRoll} from '../dist/engine.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';
import {projectedTexture} from '../dist/die-textures.mjs';
const config={seed:'0000000000A7',mode:'full',rules:2,wild:true,queue:true,queueOwned:true,keepsakes:true};
const attempts=Array.from({length:36},(_,i)=>(100+i).toString(16).padStart(12,'0')+':0');
test('Galaxy is personal attempt 37, independent of die face or closure',()=>{
 const base=playable(config),p=readDiceProgress({attempts});
 assert.equal(shouldDealGalaxy(p,base),true);
 assert.equal(shouldDealGalaxy(p,base,{testing:true}),false);
 assert.equal(shouldDealGalaxy(p,playable({...config,queueOwned:undefined})),false);
 assert.equal(shouldDealGalaxy(readDiceProgress({attempts:attempts.slice(1)}),base),false);
 const event=playable({...config,galaxyAt:0});
 assert.equal(event.deck[0],galaxyTicketId);
 const setback=resolveTestRoll(event,'bold',false,1);
 assert.equal(setback.entries[0].closed,false);
 assert.equal(recordDiceProgress(p,setback,{testing:true}),p);
 const result=recordDiceProgress(p,setback);
 assert.equal(result.attempts.length,37);
 assert.ok(availableDice(result).includes('galaxy'));
 assert.equal(shouldDealGalaxy(result,base),false);
 assert.equal(recordDiceProgress(result,setback),result);
});
test('placing the special ticket preserves the past, restores from save, and encodes exact challenge order without ownership',()=>{
 const base=resolve(playable(config),'careful');
 const event=restoreRun({seed:base.seed,config:{...base.config,galaxyAt:1},moves:movesOf(base)});
 assert.deepEqual(event.entries,base.entries);
 assert.equal(event.deck[1],galaxyTicketId);
 const receipt=decodeChallenge(encodeChallenge(event.config));
 assert.equal(receipt.galaxyAt,1);assert.equal(receipt.queueOwned,undefined);
 assert.deepEqual(playable(receipt).deck,event.deck);
 assert.throws(()=>playable({...config,galaxyAt:10}));
});
test('earned ordinary dice have separate goals and do not become selectable until revealed',()=>{
 const p=readDiceProgress(),run=playable(config);
 const rolled=resolveTestRoll(run,'careful',false,20);
 const next=recordDiceProgress(p,rolled);
 assert.equal(next.earned.amber.length,1);
 assert.deepEqual(availableDice(next),['night']);
 assert.deepEqual(availableDice(revealDice(next)),['night','amber']);
 assert.deepEqual(availableDice(readDiceProgress({revealed:['red','galaxy']})),['night']);
});
test('textures have anchored face geometry and Galaxy adds star and nebula marks',()=>{
 const face=[[0,0],[10,0],[0,10]],a=projectedTexture('galaxy',1,face);
 const b=projectedTexture('galaxy',1,face.map(([x,y])=>[x+4,y+7]));
 assert.ok(a.length>10);assert.ok(a.some(m=>m.width>4));
 assert.ok(a.every((m,i)=>Math.abs(b[i].from[0]-m.from[0]-4)<1e-9&&Math.abs(b[i].from[1]-m.from[1]-7)<1e-9));
 assert.deepEqual(projectedTexture(undefined,1,face),[]);
});
test('collection shows progress across shifts but never gives away the Galaxy ticket number',()=>{
 const progress=readDiceProgress({attempts,earned:{blueprint:attempts.slice(0,12)}});
 assert.match(diceGalleryStatus(progress,'blueprint','night').text,/12 of 20 tickets closed/);
 assert.deepEqual(diceGalleryStatus(progress,'galaxy','night'),{text:'Locked. Found on a mystery ticket.',canEquip:false});
 assert.equal(diceGalleryStatus(progress,'night','night').canEquip,false);
 assert.equal(diceGalleryStatus(progress,'night','amber').canEquip,true);
 const run=resolveTestRoll(playable(config),'careful',false,20),earned=recordDiceProgress(progress,run);
 assert.match(diceGalleryStatus(earned,'amber','night').text,/performance review/);
 assert.equal(diceGalleryStatus(revealDice(earned),'amber','night').canEquip,true);
});
test('a review can cite the exact award ticket after a reload, but replays do not get award cards',()=>{
 const run=resolveTestRoll(playable(config),'careful',false,20);
 const progress=recordDiceProgress(readDiceProgress(),run);
 assert.deepEqual(diceReviewAwards(progress,run),[]);
 const afterReload=readDiceProgress(JSON.parse(JSON.stringify(revealDice(progress))));
 assert.deepEqual(diceReviewAwards(afterReload,run),[{id:'amber',reason:'Rolled a natural 20.',entry:run.entries[0]}]);
 assert.deepEqual(diceReviewAwards(afterReload,{...run,seed:'0000000000A8'}),[]);
 assert.deepEqual(diceReviewAwards(afterReload,{...run,config:{...run.config,queueOwned:false}}),[]);
});
test('material patterns are deterministic, distinct and remain inside face coordinates',()=>{
 const face=[[0,0],[1,0],[0,1]],types=['resin','speckle','brushed','grid','galaxy'];
 const textures=types.map(type=>projectedTexture(type,7,face));
 assert.equal(new Set(textures.map(rows=>JSON.stringify(rows))).size,types.length);
 for(const [i,rows] of textures.entries()){
  assert.deepEqual(rows,projectedTexture(types[i],7,face));
  assert.ok(rows.every(mark=>[mark.from,mark.to].every(([x,y])=>x>=0&&y>=0&&x+y<=1)));
 }
});
