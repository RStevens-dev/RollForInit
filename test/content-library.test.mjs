import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {records,groupNames,outcomes,findRecords} from '../dist/content-library/data.mjs';
import {allTickets,createVariant,resolve} from '../dist/engine.mjs';
import {ticketBrief,ticketOptions} from '../dist/ticket-options.mjs';
import {currentRules} from '../dist/probation.mjs';
import {items,deskStyles} from '../dist/keepsakes.mjs';
import {keepsakeIllustration} from '../dist/keepsake-illustrations.mjs';
import {wildTickets} from '../dist/wild-tickets.mjs';
import {trialIds} from '../dist/trial-bank.mjs';
import {catalog} from '../dist/chains/catalog-v1.mjs';

test('the library indexes all current tickets, compatible legacy routes, and playable objects',()=>{
 const {tickets,objects}=records;
 assert.equal(tickets.length,allTickets.length+trialIds.length+wildTickets.length+1+catalog.chains.flatMap(r=>r.chapters).length);
 assert.equal(new Set(tickets.map(r=>r.id)).size,tickets.length);
 assert.equal(objects.length,Object.keys(items).length+1);
 assert.ok(objects.some(r=>r.id==='visitor-badge'&&r.use.includes('15')));
 for(const {id} of objects.filter(o=>o.id!=='visitor-badge')){
  for(const style of deskStyles){
   if(!keepsakeIllustration(id,style))assert.ok(readFileSync(new URL('../dist/desk-art/'+style+'-'+id+'-relic.webp',import.meta.url)).length>0);
  }
 }
 const byId=new Map(tickets.map(r=>[r.id,r]));
 for(const r of tickets){
  if(r.next)assert.equal(byId.get(r.next)?.previous,r.id);
  if(r.previous)assert.equal(byId.get(r.previous)?.next,r.id);
 }
});
test('every response label agrees with the playable engine and all 20 faces are covered by previews',()=>{
 for(const r of records.tickets){
  assert.equal(r.brief,ticketBrief(r.card,{mode:r.mode}));
  assert.deepEqual(r.options,ticketOptions(r.card,{mode:r.mode}));
  for(const o of r.options){
   const run=createVariant('ABCDEF123456',[r.card.id]);
   assert.equal(resolve({...run,config:{mode:r.mode,rules:currentRules}},o.id).entries[0].action,o.action,r.id+': '+o.id);
  }
 }
 for(const group of groupNames.tickets){
  const r=records.tickets.find(row=>row.group===group);
  for(const o of r.options)for(const assist of [true,false]){
   const shows=outcomes(r,o.id,assist);
   assert.deepEqual(shows.flatMap(row=>row.faces).sort((a,b)=>a-b),Array.from({length:20},(_,i)=>i+1),r.id+': '+o.id);
   assert.ok(shows.every(row=>row.summary&&row.label));
  }
 }
});
test('search uses responses, groups, IDs, and keepsake text',()=>{
 assert.ok(findRecords('tickets','Milestone','live sky').some(r=>r.id==='galaxy-planetarium'));
 assert.equal(findRecords('tickets','Interview','').length,trialIds.length);
 assert.equal(findRecords('objects','Interview','visitor').at(0)?.id,'visitor-badge');
 assert.equal(findRecords('tickets','Case follow-ups','c-d10-9-2').at(0)?.previous,'d10-9');
 assert.ok(findRecords('options','Dice','teal speckle').length);
});
test('catalog is unlinked and read only',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 for(const p of ['index.html','trial/index.html','challenge/index.html'])assert.doesNotMatch(read(p),/content-library/);
 assert.match(read('content-library/index.html'),/name="robots" content="noindex, nofollow, noarchive"/);
 assert.doesNotMatch(read('content-library/library.mjs'),/localStorage|sessionStorage|writeDesk/);
});
