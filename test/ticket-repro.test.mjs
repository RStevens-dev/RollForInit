import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTicketRepro,readTicketRepro,reproLimit} from '../dist/ticket-repro.mjs';
import {playable} from '../dist/viral-runs.mjs';
import {currentTicket,resolve,resolveTestRoll} from '../dist/engine.mjs';
import {scenario,ticketRun,ticketCatalog} from '../dist/qa-lab.mjs';
import {badgeReturnMatches,recordBadgeRoll} from '../dist/visitor-badge.mjs';
import {readDiceProgress} from '../dist/dice-unlocks.mjs';

const seed='112233AABBCC';
const browserAppearance={style:'pencil',die:'galaxy',skipMotion:true,simple:true};

test('repro restores an ordinary ticket draft or written result without saving anything',()=>{
 let run=playable({seed,rules:2,queue:true,wild:true,queueOwned:true,keepsakes:true,setting:21});
 run=resolve(run,'bold',true);
 const desk={held:['key'],seen:['clip','key'],perk:{id:'key',left:3},debts:[]};
 for(const phase of ['ticket','result']){
  const code=makeTicketRepro({run,desk,phase,help:true,move:'bold',armed:'key',appearance:browserAppearance});
  const snapshot=readTicketRepro(' '+code+'\n');
  assert.deepEqual(snapshot.run,run);
  assert.deepEqual(snapshot.appearance,browserAppearance);
  assert.equal(snapshot.phase,phase);
  assert.equal(snapshot.help,true);
  assert.equal(snapshot.move,'bold');
  assert.equal(snapshot.armed,'key');
  assert.deepEqual(snapshot.desk,{...desk,origins:{}});
  assert.equal(currentTicket(snapshot.run).id,currentTicket(run).id);
 }
});
test('repro keeps forced test outcomes, award identity and milestone receipt',()=>{
 const s=scenario('badge');
 const run=resolveTestRoll(s.run,'careful',false,1);
 const badge=recordBadgeRoll(s.lab.badge,run);
 const recovered=readTicketRepro(makeTicketRepro({run,phase:'result',desk:s.desk,badge,forcedFace:20,diceProgress:readDiceProgress()}));
 assert.equal(recovered.run.entries.at(-1).face,1);
 assert.equal(recovered.forcedFace,20);
 assert.equal(badgeReturnMatches(recovered.lab.badge,recovered.run),true);
 const linked=ticketCatalog().find(t=>t.previous),lab=ticketRun(linked.id,{prior:'handoff'});
 assert.deepEqual(readTicketRepro(makeTicketRepro({run:lab.run,phase:'ticket',desk:lab.desk})).run,lab.run);
});
test('only allowlisted state is copied; malformed or oversized reports are rejected',()=>{
 const run=playable({seed,title:'PRIVATE TITLE',intro:'PRIVATE NOTE'});
 const report=makeTicketRepro({run,phase:'ticket',desk:{held:['key'],origins:{key:{lead:'PRIVATE NAME',title:'PRIVATE LABEL'}},perk:{id:'key',left:2,extra:'PRIVATE TEXT'}}});
 const data=Buffer.from(report.split('.')[1],'base64url').toString();
 assert.doesNotMatch(data,/PRIVATE/);
 for(const value of ['shift seed','RFI-REPRO-1.e30','RFI-REPRO-1.'+'x'.repeat(reproLimit),report.replace('1.','2.'),report+'!']){
  assert.throws(()=>readTicketRepro(value));
 }
});
