import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {shiftOverview,progressSegments,deskFocus,nextAssignment,ticketDisposition} from '../dist/desk-status.mjs';
import {playable,restoreRun} from '../dist/viral-runs.mjs';

test('service desk progress follows the real deck and replays an existing save',()=>{
 assert.deepEqual(shiftOverview(),{attempted:0,closed:0,total:10,remaining:10,state:'Not started'});
 for(const [mode,total] of [['full',10],['daily',10],['friday',3],['trial',1]]){
  const config={mode,seed:'ABCDEF123456'},run=playable(config);
  assert.equal(run.deck.length,total);
  const saved=restoreRun({seed:run.seed,config:run.config,moves:[{id:'careful',assist:false}]});
  assert.deepEqual(shiftOverview(saved),{attempted:1,closed:Number(saved.entries[0].closed),total,remaining:total-1,state:total===1?'Complete':'In progress'});
  const segments=progressSegments(1,total);
  assert.equal(segments.length,total);
  assert.equal(segments[0],'done');
  assert.equal(segments.filter(s=>s==='current').length,total>1?1:0);
 }
});

test('all entry URLs expose the same service-desk controls without duplicate IDs',()=>{
 const files=['index.html','trial/index.html','challenge/index.html'];
 const required=['menuToggle','sidebar','overviewNav','ticketsNav','count','metricClosed','deskProgress','start','resume','suggested','queueFull','full','anotherFull','otherSaves','trial','daily','friday','logbook','how','theme','create','replay','import','shareTrial','modal','announcement'];
 for(const file of files){
  const html=readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
  const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,file);
  for(const id of required)assert.ok(ids.includes(id),file+' '+id);
  assert.ok(!ids.includes("practice"),file+" must not offer another trial");
  assert.match(html,/<details class="desk-drawer"><summary>/);
  assert.match(html,/<dialog id="modal" aria-labelledby="modalTitle">/);
  assert.match(html,/<script type="module" src="(?:\.\/|\.\.\/)game\.mjs\?/);
 }
});

const toLum=hex=>{
 const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
 return rgb.map((v,i)=>(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]).reduce((a,b)=>a+b,0);
};
const ratio=(a,b)=>{
 const v=[toLum(a),toLum(b)].sort((a,b)=>a-b);
 return (v[1]+.05)/(v[0]+.05);
};
test('critical dashboard text and controls meet the contrast targets in all themes',()=>{
 const css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
 const palette=s=>Object.fromEntries(Array.from(s.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/gi),x=>x.slice(1,3)));
 const root=palette(css.match(/:root\s*\{([^}]*)\}/)[1]);
 const names=['night','helpdesk','amber','red','blueprint'];
 for(const name of names){
  const p={...root,...(name==='night'?{}:palette(css.match(new RegExp(':root\\[data-theme="'+name+'"\\]\\s*\\{([^}]*)\\}'))[1]))};
  for(const [fg,bg,minimum] of [['text','bg',4.5],['text','card',4.5],['muted','sidebar',4.5],['muted','panel',4.5],['muted','card',4.5],['ink','accent',4.5],['accent','bg',4.5],['control','panel',3],['focus','panel',3],['good','card',3],['warning','card',3],['critical','card',3]]){
   assert.ok(ratio(p[fg],p[bg])>=minimum,`${name}: ${fg}/${bg} ${ratio(p[fg],p[bg]).toFixed(2)} < ${minimum}`);
  }
 }
});


test('the first ticket never outranks a saved shift or a result waiting for review',()=>{
 const start=playable({mode:'trial',seed:'ABCDEF123456'});
 const last=restoreRun({seed:start.seed,config:start.config,moves:[{id:'careful'}]});
 assert.equal(deskFocus(null),'onboarding');
 assert.equal(deskFocus(start),'resume');
 assert.equal(deskFocus(last,'result'),'resume');
 assert.equal(deskFocus(last,'ticket'),'after-shift');
 assert.equal(nextAssignment(last,{dailyStarted:true}),'full');
});

test('the assignment recommendation avoids immediately repeating today’s Daily Shift',()=>{
 const daily=playable({mode:'daily',seed:'ABCDEF123456'});
 const full=playable({mode:'full',seed:'ABCDEF123456'});
 assert.equal(nextAssignment(daily,{dailyStarted:true}),'friday');
 assert.equal(nextAssignment(daily),'daily');
 assert.equal(nextAssignment(full),'daily');
 assert.equal(nextAssignment(full,{dailyStarted:true,fridayStarted:true}),'full');
});

test('failed and handed-off tickets advance attempts without adding a closed ticket',async()=>{
 const {resolveTestRoll}=await import('../dist/engine.mjs');
 let run=playable({seed:'00000000005B',rules:2});
 run=resolveTestRoll(run,'careful',false,1);
 assert.equal(ticketDisposition(run.entries.at(-1)),'Still open · left for follow-up');
 assert.equal(shiftOverview(run).attempted,1);
 assert.equal(shiftOverview(run).closed,0);
 run=resolveTestRoll(run,'handoff',false,20);
 assert.equal(ticketDisposition(run.entries.at(-1)),'Still open · handed off to a new owner');
 assert.deepEqual(shiftOverview(run),{attempted:2,closed:0,total:10,remaining:8,state:'In progress'});
 run=resolveTestRoll(run,'careful',false,20);
 assert.equal(ticketDisposition(run.entries.at(-1)),'Ticket closed');
 assert.equal(shiftOverview(run).attempted,3);
 assert.equal(shiftOverview(run).closed,1);
});

test('the new brand, trial button and clean footer are consistent across entry URLs',()=>{
 for(const file of ['index.html','trial/index.html','challenge/index.html']){
  const html=readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
  assert.match(html,/<title>No Experience Preferred/);
  assert.match(html,/id="trial">Take the trial shift/);
  assert.match(html,/id="trialTitle">IT Support Trainee/);
  assert.match(html,/property="og:image" content="https:\/\/[^"]+\/hiring-preview\.png"/);
  assert.doesNotMatch(html,/Earlio|Roll For Init|tiktok\.com/i);
 }
 const png=readFileSync(new URL('../dist/hiring-preview.png',import.meta.url));
 assert.equal(png.readUInt32BE(16),1200);
 assert.equal(png.readUInt32BE(20),630);
});

test('Dev’s note is an expanded native disclosure on each ticket',()=>{
 const game=readFileSync(new URL('../dist/game.mjs',import.meta.url),'utf8');
 assert.match(game,/<details class="lead-note" open><summary>Note from Dev<\/summary>/);
});

test('the d20 is the only roll action and the Call Dev button sits beside the open note',()=>{
 const game=readFileSync(new URL('../dist/game.mjs',import.meta.url),'utf8');
 assert.equal(game.match(/data-act="roll"/g).length,1);
 assert.match(game,/<button type="button" class="roll-die physical-tray" data-act="roll" aria-label="Roll d20"/);
 assert.match(game,/<div class="dev-notes"><details class="lead-note" open>[\s\S]*?<button type="button" class="call-note" data-act="help"/);
});

test('the real performance review can continue to Full Shift without a die throw or replacing a draft',()=>{
 const game=readFileSync(new URL('../dist/game.mjs',import.meta.url),'utf8');
 assert.match(game,/data-act="rollNextShift"[\s\S]*?resumeFull\?'Resume Full Shift':'Roll into the next shift'/);
 assert.match(game,/case 'rollNextShift':if\(!testSession&&phase!=='result'&&done\(run\)\)return openLane\('full',\{newFull:true\}\)/);
 assert.match(game,/if\(entry&&!.+slotState\(entry\)==='review'\)\)return resume\(entry\)/);
 assert.match(game,/<summary>Tickets left open<\/summary>/);
});

test('a completed overview shows one compact review record and prioritizes continuing play',()=>{
 for(const route of ['index.html','trial/index.html','challenge/index.html']){
  const html=readFileSync(new URL('../dist/'+route,import.meta.url),'utf8');
  assert.match(html,/<section class="last-shift-slip" id="lastShiftSlip" aria-labelledby="lastShiftTitle" hidden>/);
  assert.match(html,/id="lastShiftReview">View review/);
 }
 const game=readFileSync(new URL('../dist/game.mjs',import.meta.url),'utf8');
 assert.match(game,/if\(unfinished\)[\s\S]*?return \{\.\.\.lanes.full,cta:'Roll into the next shift'/);
 assert.match(game,/\$\('overviewStatus'\)\.hidden=!active;/);
});
