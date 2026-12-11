import test from 'node:test';
import assert from 'node:assert/strict';
import {firstFullTrialIntro,openingBrief,trialPitch} from '../dist/trial-callbacks.mjs';
import {trialOffer} from '../dist/printer-trial.mjs';
import {trialIds} from '../dist/trial-bank.mjs';
import {resolve,resolveTestRoll} from '../dist/engine.mjs';
import {playable} from '../dist/viral-runs.mjs';
import {packSave,unpackSave} from '../dist/shift-saves.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';

const seed='ABCDEF123456';
test('every trial ticket gets distinct, linked pitch and briefing text for all three dispositions',()=>{
 const pitches=new Set(),briefs=new Set();
 for(const id of trialIds){
  const trial=playable({mode:'trial',seed,tickets:[id],rules:2});
  assert.equal(firstFullTrialIntro({run:trial}),undefined);
  for(const [move,face] of [['careful',20],['handoff',20],['careful',1]]){
   const run=resolveTestRoll(trial,move,false,face),entry=run.entries[0];
   const pitch=trialPitch(entry),brief=firstFullTrialIntro({run});
   assert.equal(trialOffer(entry).opening,pitch);
   assert.ok(pitch.length>=25&&brief.length>=25&&brief.length<=200);
   pitches.add(pitch);briefs.add(brief);
   if(id==='trial-captions'&&move==='careful'&&face===20){
    assert.match(pitch,/stopped Finance/);assert.match(brief,/Kim.*budget cuts/);
   }
  }
 }
 assert.equal(pitches.size,39);assert.equal(briefs.size,39);
});
test('the callback survives reload and ends after the first ticket without affecting saved shifts or rules',()=>{
 const trial=playable({mode:'trial',seed,tickets:['trial-captions'],rules:2});
 const savedTrial={run:resolve(trial,'careful'),phase:'ticket'};
 const regular=playable({mode:'full',seed,rules:2});
 assert.equal(firstFullTrialIntro(savedTrial,{run:regular}),undefined);
 assert.equal(firstFullTrialIntro({run:regular}),undefined);
 const intro=firstFullTrialIntro(savedTrial);
 const promoted=playable({...regular.config,intro});
 assert.equal(openingBrief(unpackSave(packSave({run:promoted,phase:'ticket'})).run),intro);
 assert.equal(promoted.config.trialIntro,intro);
 assert.equal(decodeChallenge(encodeChallenge(promoted.config)).intro,undefined);
 const old=Buffer.from(JSON.stringify([2,seed,0,null,null,intro])).toString('base64url');
 assert.equal(decodeChallenge('#c='+old).intro,undefined);
 for(const mode of ['friday','custom']){
  const config={seed,mode,intro:'The original shift intro stays.',...(mode==='custom'?{tickets:['d1-1','d2-1','d3-1']}:{})};
  assert.equal(decodeChallenge(encodeChallenge(config)).intro,config.intro);
 }
 assert.equal(openingBrief(resolve(promoted,'careful')),undefined);
 assert.equal(openingBrief(playable({mode:'daily',seed,intro})),undefined);
 assert.deepEqual(promoted.deck,regular.deck);
 assert.deepEqual(resolve(promoted,'careful').entries,resolve(regular,'careful').entries);
});
