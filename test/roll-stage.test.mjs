import test from 'node:test';
import assert from 'node:assert/strict';
import {rollCue,throwPose,priorWarnings} from '../dist/roll-stage.mjs';

test('standard rolls are brief while 1 and 20 have distinct beats',()=>{
 const normal=rollCue({face:16,closed:true,label:'FIXED'});
 assert.equal(normal.stamp,'Ticket closed');assert.ok(normal.duration<=600);
 assert.equal(rollCue({face:4,label:'SETBACK'}).stamp,'Still open');
 assert.equal(rollCue({face:10,label:'CLEAN HANDOFF'}).stamp,'Handed off');
 assert.ok(rollCue({face:1},{filed:true}).duration>normal.duration);
 assert.equal(rollCue({face:1},{filed:false}).stamp,'Critical miss');
 assert.equal(rollCue({face:1},{filed:true,ended:true}).stamp,'Off the queue');
 assert.equal(rollCue({face:20},{filed:true,priorStrikes:2}).cleared,2);
 assert.equal(rollCue({face:20},{filed:true,priorStrikes:2}).stamp,'Record cleared');
 assert.equal(rollCue({face:20},{filed:false,priorStrikes:2}).cleared,0);
});
test('each throw travels onto the ticket, slows, and lands face-on without drift',()=>{
 for(const [w,h] of [[306,156],[820,178]])for(const kind of ['standard','one','twenty']){
  const first=throwPose(0,w,h,kind),mid=throwPose(.5,w,h,kind),end=throwPose(1,w,h,kind);
  assert.ok(first.x<mid.x&&mid.x<end.x);
  assert.ok(first.ax>mid.ax&&mid.ax>end.ax);
  assert.deepEqual([end.x,end.y,end.ax,end.ay,end.az,end.radius],[w*.5,h*.48,0,0,kind==='one'?-0:0,Math.min(w,h)*.39]);
  assert.ok(first.radius<end.radius);assert.deepEqual(end,throwPose(2,w,h,kind));
 }
});

test('a filed natural 20 keeps the right stamp on reload',()=>{
 const entries=[1,20,1,4,1,20].map(face=>({face}));
 assert.equal(priorWarnings(entries),2);
 assert.equal(rollCue(entries.at(-1),{filed:true,priorStrikes:priorWarnings(entries)}).stamp,'Record cleared');
});
