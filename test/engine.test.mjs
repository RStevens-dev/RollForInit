import test from 'node:test';
import assert from 'node:assert/strict';
import {tickets,totalPaths,begin,step,ending,rollDie,tier} from '../dist/engine.mjs';
test('all 120 authored starting paths are distinct, reachable, and finish',()=>{
 assert.equal(totalPaths,120);
 const unique=new Set();
 const finals=new Set();
 for(const [i,t] of tickets.entries()){
  assert.equal(t.beats.length,20);
  for(let face=1;face<=20;face++){
   const s=begin(i,face);assert.equal(s.face,face);
   unique.add(t.beats[face-1]);
   for(const first of [1,10,20])for(const second of [1,10,20])for(const third of [1,10,20]){
    for(let code=0;code<27;code++){
     let r=s;
     for(let n=0;n<3;n++)r=step(r,Math.floor(code/3**n)%3,[first,second,third][n]);
     assert.equal(r.stage,3);assert.equal(r.history.length,3);
     finals.add(ending(r)[0]);
    }
   }
  }
 }
 assert.equal(unique.size,120);assert.equal(finals.size,6);
});
test('natural rolls, input validation and fail-forward',()=>{
 assert.equal(rollDie(()=>0),1);assert.equal(rollDie(()=>.99999),20);
 assert.equal(tier(20),'Natural twenty');
 for(const face of [0,21,1.5,NaN])assert.throws(()=>begin(0,face));
 const r=begin(0,20);
 assert.equal(step(r,1,1).history[0].result,2);
 assert.equal(step(r,1,20).history[0].result,0);
 assert.equal(step(r,1,1).stage,1);
 assert.throws(()=>step(r,99,20));
});
