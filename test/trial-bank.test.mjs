import test from 'node:test';
import assert from 'node:assert/strict';
import {classicTrialId,dealTrial,trialCards,trialIds} from '../dist/trial-bank.mjs';
import {approaches,bank,currentTicket,resolve,resolveTestRoll,route,seededFace} from '../dist/engine.mjs';
import {done,movesOf,playable,restoreRun} from '../dist/viral-runs.mjs';
import {decodeChallenge,encodeChallenge} from '../dist/challenge.mjs';
import {packSave,unpackSave} from '../dist/shift-saves.mjs';
import {trialOffer} from '../dist/printer-trial.mjs';
import {currentRules} from '../dist/probation.mjs';

const seed='ABCDEF123456';
const trial=tickets=>playable({mode:'trial',seed,rules:currentRules,...(tickets?{tickets}:{})});

test('13 trial tickets can be drawn and the previous ticket never repeats immediately',()=>{
 assert.equal(trialCards.length,12);
 assert.equal(new Set(trialIds).size,13);
 const draws=Array.from({length:26},(_,i)=>i.toString(16).padStart(12,'0'));
 assert.deepEqual(new Set(draws.map(s=>dealTrial(s))),new Set(trialIds));
 for(const last of trialIds)assert.deepEqual(new Set(draws.map(s=>dealTrial(s,last))),new Set(trialIds.filter(id=>id!==last)));
});

test('old trial links replay the printer; trial choices never leak into the regular routes',()=>{
 assert.equal(currentTicket(trial()).id,classicTrialId);
 const legacy=decodeChallenge(encodeChallenge({mode:'trial',seed,rules:currentRules}));
 assert.equal(currentTicket(playable(legacy)).id,classicTrialId);
 assert.equal(bank.length,100);
 assert.deepEqual(playable({mode:'full',seed}).deck,route(seed));
 for(const id of trialIds.slice(1)){
  assert.ok(!bank.some(t=>t.id===id));
  assert.throws(()=>playable({mode:'custom',seed,tickets:[id,'d1-1','d1-2']}));
 }
 for(const bad of [[],['d1-2'],['missing'],trialIds.slice(0,2)])assert.throws(()=>trial(bad));
});

test('every alternate resolves all three choices and round-trips exact saves, challenges, and receipts',()=>{
 for(const card of trialCards){
  const r=trial([card.id]);
  assert.equal(currentTicket(r).title,card.title);
  for(const a of approaches){
   const rolling=packSave({run:r,phase:'ticket',move:a.id,help:true});
   assert.deepEqual(unpackSave(rolling),{run:r,phase:'ticket',move:a.id,help:true});
   const next=resolve(r,a.id,true),entry=next.entries[0];
   assert.equal(entry.face,seededFace(r.seed,0));
   assert.equal(entry.target,card.difficulty);
   assert.equal(entry.action,a.id==='careful'?card.safe:a.id==='bold'?card.bold:'Hand off to '+card.lead);
   assert.equal(done(next),true);
   const link=decodeChallenge(encodeChallenge({...next.config,moves:movesOf(next),scene:0}));
   assert.deepEqual(restoreRun({config:link,seed,moves:link.moves}),next);
   const fail=resolveTestRoll(r,a.id,false,1).entries[0];
   const success=resolveTestRoll(r,a.id,false,20).entries[0];
   assert.equal(fail.summary,card.critical);
   assert.notEqual(fail.summary,success.summary);
   assert.match(trialOffer(fail).opening,/still open/);
   assert.match(trialOffer(success).opening,a.id==='handoff'?/own the ticket/:/closed the ticket/);
   assert.equal(trialOffer(success,{resume:true}).action,'Resume my full shift');
  }
 }
});
