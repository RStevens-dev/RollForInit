import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from '../dist/shift-bank.mjs';
import {linkedTicket} from '../dist/ticket-chains.mjs';
import {ticketWriting,writtenTicketIds,writtenCallbackIds,reviewDecision,returnHandoff} from '../dist/ticket-writing.mjs';

test('editorial overlays cover all departments while leaving stable authored mechanics in place',()=>{
 const frozen=JSON.stringify(bank),byId=new Map(bank.map(t=>[t.id,t]));
 assert.equal(writtenTicketIds.length,40);
 assert.equal(new Set(writtenTicketIds.map(id=>byId.get(id).desk)).size,10);
 assert.equal(writtenCallbackIds.length,17);
 for(const t of [...writtenTicketIds.map(id=>byId.get(id)),...writtenCallbackIds.map(linkedTicket)]){
  assert.ok(t?.id);
  const row=ticketWriting(t);
  assert.notEqual(row.brief,t.brief);
  assert.deepEqual(Object.keys(row.hints),['careful','bold','handoff']);
  assert.ok(new Set(Object.values(row.hints)).size===3);
  assert.ok(!('id' in row)&&!('difficulty' in row));
 }
 assert.equal(ticketWriting({id:'wild-goose'}),null);
 assert.equal(JSON.stringify(bank),frozen);
});

test('review and resume copy cite actual logged actions and distinguish still-open handoffs',()=>{
 const run={entries:[
  {id:'d8-4',title:'The blue screen before payroll',closed:true,approach:'careful',action:'Collect the crash signature'},
  {id:'d9-5',title:'The room that isn’t accessible',closed:false,approach:'handoff',label:'CLEAN HANDOFF',action:'Hand off to Sol'}
 ]};
 assert.match(reviewDecision(run),/closed.+blue screen before payroll.+Collect the crash signature/);
 assert.match(returnHandoff(run),/handed off.+room that isn’t accessible.+still open/);
 assert.equal(returnHandoff({entries:[run.entries[0]]}),'');
 assert.equal(reviewDecision({entries:[]}), '');
});
