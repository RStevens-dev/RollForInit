import test from 'node:test';
import assert from 'node:assert/strict';
import {trialRollExplanation,firstBadgeHint,reviewDebrief} from '../dist/first-shift-copy.mjs';
import {playable} from '../dist/viral-runs.mjs';
import {resolveTestRoll,testFaces} from '../dist/engine.mjs';
test('trial explanation reflects what Dev actually changed without printing math',()=>{
 const run=playable({seed:'0000000000A7',mode:'trial',rules:2});
 const trial=(face,assist=true,approach='bold')=>resolveTestRoll(run,approach,assist,face).entries[0];
 assert.match(trialRollExplanation(trial(1)),/natural 1 still fails/);
 assert.match(trialRollExplanation(trial(20)),/didn’t change/);
 for(const approach of ['careful','bold','handoff']){
  for(const face of testFaces.filter(n=>n>1&&n<20)){
   const e=trial(face,true,approach),solo=trial(face,false,approach);
   const actual=trialRollExplanation(e);
   assert.doesNotMatch(actual,/\d|threshold|modifier|points/i);
   if(e.total>=e.target&&solo.total<solo.target)assert.match(actual,/made the (difference|handoff)/);
   if((e.label==='WORKAROUND ONLY'||e.label==='PARTIAL HANDOFF')&&solo.total<solo.target-3)assert.match(actual,/turned a setback/);
  }
 }
});
test('badge coaching appears on the first eligible ticket only and never equips it',()=>{
 const run={config:{mode:'full',queueOwned:true},entries:[]},badge=Object.freeze({tickets:Object.freeze([])});
 assert.match(firstBadgeHint(run,badge,{held:true}),/\+2/);
 assert.match(firstBadgeHint(run,badge,{held:true,armed:true}),/Ready/);
 assert.equal(firstBadgeHint(run,badge), '');
 assert.equal(firstBadgeHint(run,{tickets:['some-ticket']},{held:true}), '');
 assert.equal(firstBadgeHint({...run,entries:[{}]},badge,{held:true}), '');
 assert.equal(firstBadgeHint(run,badge,{held:true,testing:true}), '');
 assert.equal(firstBadgeHint({...run,config:{mode:'full'}},badge,{held:true}), '');
});
test('Dev cites a real good call and queued open case without predicting the next ticket',()=>{
 const win={id:'win',title:'Overnight coverage',action:'Confirm the backup lead',approach:'careful',closed:true};
 const open={id:'open',title:'The lobby playlist',action:'Restart audio',closed:false};
 const later={id:'later',title:'The envelope',action:'Print again',closed:false};
 const withQueue=reviewDebrief({entries:[win,open,later]},{queued:e=>e.id==='open'});
 assert.match(withQueue.win,/Overnight coverage.+Confirm the backup lead/);
 assert.match(withQueue.next,/queued a follow-up.+lobby playlist/);
 assert.match(reviewDebrief({entries:[win,open]}).next,/still open in your log/);
 assert.equal(reviewDebrief({entries:[open]}).win,'');
 assert.match(reviewDebrief({entries:[{...open,label:'CLEAN HANDOFF'}]}).next,/new owner/);
 assert.match(reviewDebrief({entries:[open,win]},{caseKey:()=>1}).next,/Nothing left open/);
 assert.deepEqual(reviewDebrief({entries:[]}),{win:'',next:''});
});
