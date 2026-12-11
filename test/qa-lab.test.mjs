import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {currentTicket,resolveTestRoll} from '../dist/engine.mjs';
import {linkedUpdate} from '../dist/ticket-chains.mjs';
import {badgeReturnMatches,recordBadgeRoll} from '../dist/visitor-badge.mjs';
import {recordDiceProgress,shouldDealGalaxy} from '../dist/dice-unlocks.mjs';
import {galaxyTicketId} from '../dist/galaxy-ticket.mjs';
import {restoreRun} from '../dist/viral-runs.mjs';
import {cleanDesk,deskLimit,effects,items,settleDesk} from '../dist/keepsakes.mjs';
import {itemCatalog,rollBreakdown,scenario,stageItem,ticketCatalog,ticketRun} from '../dist/qa-lab.mjs';

test('all library tickets, including interview and legacy cases, can start in the sandbox',()=>{
 for(const row of ticketCatalog()){
  const isolate=ticketRun(row.id,{chain:false}),linked=ticketRun(row.id);
  assert.equal(currentTicket(isolate.run).id,row.card.id,row.id);
  assert.equal(currentTicket(linked.run).id,row.card.id,row.id);
  if(row.next)assert.equal(linked.run.deck[linked.run.entries.length+1],row.next,row.id);
 }
 assert.equal(ticketRun('invalid'),null);
});
test('authored callbacks use the chosen previous outcome and the real earlier action',()=>{
 const t=ticketCatalog().find(row=>row.previous);
 for(const [prior,result] of [['closed','TICKET CLOSED'],['handoff','CLEAN HANDOFF'],['open','SETBACK']]){
  const {run}=ticketRun(t.id,{prior});
  const earlier=run.entries.at(-1),callback=linkedUpdate(run,currentTicket(run));
  assert.equal(callback.previousAction,earlier.action);
  if(prior==='closed')assert.ok(earlier.closed);else assert.match(earlier.label,new RegExp(result));
 }
});
test('the milestone presets use normal reward rules without touching any browser storage',()=>{
 const badge=scenario('badge'),failed=resolveTestRoll(badge.run,'careful',false,1);
 assert.equal(badge.lab.badge.tickets.length,14);
 assert.equal(badgeReturnMatches(recordBadgeRoll(badge.lab.badge,failed),failed),true);
 const galaxy=scenario('galaxy');
 assert.equal(shouldDealGalaxy(galaxy.lab.dice,galaxy.run),true);
 const inserted=restoreRun({seed:galaxy.run.seed,config:{...galaxy.run.config,galaxyAt:0},moves:[]});
 assert.equal(currentTicket(inserted).id,galaxyTicketId);
 assert.equal(recordDiceProgress(galaxy.lab.dice,resolveTestRoll(inserted,'bold',false,1)).earned.galaxy.length,1);
 assert.equal(galaxy.lab.dice.earned.galaxy.length,0);
});
test('the two-warning reproduction can both terminate and clear without changing the base fixture',()=>{
 const {run}=scenario('probation');
 assert.equal(run.strikes,2);
 assert.equal(resolveTestRoll(run,'careful',false,1).ended,true);
 const rescued=resolveTestRoll(run,'careful',false,20);
 assert.equal(rescued.strikes,0);
 assert.equal(rescued.help,run.help+1);
 assert.equal(run.strikes,2);
});
test('all items can be staged; full desks require explicit replacement and catches are staged only for items with catches',()=>{
 let {desk}=scenario('fullDesk');
 assert.equal(desk.held.length,deskLimit);
 const other=itemCatalog().find(([id])=>!desk.held.includes(id))[0],first=desk.held[0];
 assert.equal(stageItem(desk,other,{action:'perk'}),null);
 const next=stageItem(desk,other,{action:'perk',retire:first});
 assert.equal(next.held.length,deskLimit);
 assert.ok(!next.held.includes(first));
 for(const [id,item] of itemCatalog()){
  assert.equal(stageItem(cleanDesk(),id,{action:'perk'}).perk.id,id);
  assert.equal(!!stageItem(cleanDesk(),id,{action:'catch'}),!!item.catch);
 }
 assert.equal(desk.held[0],first);
});
test('breakdown reports actual bonuses and records the sacrifice catch',()=>{
 const {run}=scenario('fullDesk'),desk=stageItem(cleanDesk(),'key',{action:'sacrifice'});
 const play=effects(desk,run,'bold','key'),result=resolveTestRoll(run,'bold',true,10,play).entries[0];
 const text=rollBreakdown(result,settleDesk(desk,play));
 assert.match(text,/d20 10 \+ response 0 \+ Dev 3 \+ item 4 = 17/);
 assert.ok(text.includes(items.key.name+' (sacrificed)'));
 assert.match(text,/Pending catches: .*2 tickets before due/);
});
test('the advanced tools load only through the guarded QA panel',()=>{
 const js=readFileSync(new URL('../dist/game.mjs',import.meta.url),'utf8');
 assert.match(js,/async function openQA\(\)\{\s*if\(!testSession\|\|testPanel\.open\)return;[\s\S]*?await import\('\.\/qa-lab-ui\.mjs(?:\?v=[^']+)?'\)/);
 assert.match(js,/const persistBadge=\(\)=>\{if\(!testSession&&visitorBadge\)/);
 for(const route of ['index.html','trial/index.html','challenge/index.html']){
  const html=readFileSync(new URL('../dist/'+route,import.meta.url),'utf8');
  assert.match(html,/<button id="editTestFace"[^>]* hidden>/);
  assert.match(html,/<dialog id="testPanel" hidden /);
  assert.doesNotMatch(html,/<script[^>]+src="[^"]*\/qa-lab(?:-ui)?\.mjs/);
 }
});
