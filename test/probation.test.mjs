import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,currentTicket,resolveTestRoll,testFaces} from '../dist/engine.mjs';
import {deskFocus,shiftOverview} from '../dist/desk-status.mjs';
import {currentRules,formattedShiftCode,readShiftCode} from '../dist/probation.mjs';
import {playable,restoreRun,done,movesOf,resultFor} from '../dist/viral-runs.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';

const seeded=seed=>playable({seed,rules:currentRules});
const roll=(run,assist=false)=>resolve(run,'careful',assist);

test('three natural ones stop the shift before the next ticket and preserve the final result',()=>{
 let run=seeded('00000000005B');
 for(let i=0;i<9;i++){
  run=roll(run);
  assert.equal(run.strikes,i<4?0:i===4?1:i<8?2:3);
  assert.equal(done(run),i===8);
 }
 assert.equal(currentTicket(run),undefined);
 assert.throws(()=>roll(run),/unavailable/);
 assert.equal(resultFor(run).grade,'ENDED');
 assert.equal(deskFocus(run,'result'),'resume');
 assert.equal(deskFocus(run,'ticket'),'after-shift');
 assert.equal(shiftOverview(run).state,'Ended early');
 const c=decodeChallenge(encodeChallenge({...run.config,moves:movesOf(run)}));
 const replay=restoreRun({seed:c.seed,config:c,moves:c.moves});
 assert.equal(replay.ended,true);
 assert.equal(replay.entries.length,9);
 assert.deepEqual(replay.entries,run.entries);
});

test('natural twenty clears pending warnings and rewards a usable extra call',()=>{
 let run=seeded('0000000000B5');
 run=roll(run,true);
 assert.equal(run.strikes,1);
 assert.equal(run.help,1);
 const lost=run.entries.at(-1);
 assert.equal(lost.face,1);
 assert.notEqual(lost.summary,'The test tells you what does not work. You roll back and record it.');
 run=roll(run,true);
 assert.equal(run.entries.at(-1).face,20);
 assert.equal(run.strikes,0);
 assert.equal(run.help,1);
 run=roll(run,true);
 assert.equal(run.help,0);
 const c=decodeChallenge(encodeChallenge({...run.config,moves:movesOf(run)}));
 assert.equal(restoreRun({seed:c.seed,config:c,moves:c.moves}).help,0);
 const overspent={...c,moves:[...c.moves,{id:'careful',assist:true}]};
 assert.throws(()=>restoreRun({seed:c.seed,config:overspent,moves:overspent.moves}),/unavailable/);
});

test('original save and unversioned code still play the same full deck',()=>{
 let old=playable({seed:'00000000005B'});
 for(let i=0;i<10;i++)old=roll(old);
 assert.equal(old.entries.length,10);
 assert.equal(old.ended,undefined);
 const c=decodeChallenge(encodeChallenge({...old.config,moves:movesOf(old)}));
 assert.equal(c.rules,undefined);
 assert.deepEqual(c.moves,movesOf(old));
 assert.deepEqual(readShiftCode(formattedShiftCode(old)),{seed:old.seed});
 assert.deepEqual(readShiftCode(formattedShiftCode(seeded(old.seed))),{seed:old.seed,rules:currentRules});
});


test('a test face is explicit and does not change the ordinary seeded outcome',()=>{
 const run=seeded('000000000020');
 assert.equal(roll(run).entries[0].face,20);
 for(const face of testFaces){
  const trial=resolveTestRoll(run,'careful',false,face);
  assert.equal(trial.entries[0].face,face);
  assert.equal(run.entries.length,0);
  assert.equal(roll(run).entries[0].face,20);
 }
 assert.throws(()=>resolveTestRoll(run,'careful',false,7),/Invalid test face/);
});
