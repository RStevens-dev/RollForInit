import {printerBrief,printerLead,printerChoice,rollMath} from './printer-trial.mjs';
import {initVirality} from './viral-ui.mjs';
import {done,modeName,restoreRun,resultFor} from './viral-runs.mjs';
import {award} from './viral-content.mjs';
import {themes,getTheme} from './themes.mjs?v=hero-d20-1';
import {parkDice,preloadDice,rendererMode,tumble} from './dice.mjs?v=mobile-dice-1';
import {portableRoll} from './portable-d20.mjs?v=hero-d20-1';
import {approaches,beats,currentTicket,resolve,validSeed} from './engine.mjs';
const $=id=>document.getElementById(id), box=$('run'), board=$('board'), modal=$('modal');
const key='roll-for-init.shift.v2';
let viral;
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let run=null,saved=null,phase='ticket',move=null,help=false,shown=false;
let theme=getTheme(),lightweight=false;
try{lightweight=localStorage.getItem('roll-for-init.lightweight.v1')==='true';}catch{}
function mode(){
 return rendererMode({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
 touch:(navigator.maxTouchPoints??0)>0||matchMedia('(pointer: coarse)').matches,lightweight});
}
try{theme=getTheme(localStorage.getItem('roll-for-init.theme.v1'));}catch{}
const heroDie=$('heroDie');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function paintHeroDie(animate=false){
 if(!heroDie?.clientWidth)return;
 heroDie.replaceChildren();
 delete heroDie.dataset.renderer;
 try{portableRoll(heroDie,20,theme,{hero:true,travel:.30,duration:animate&&!motionPreference.matches?1000:0});}catch{}
}
function paintTheme(){
 document.documentElement.dataset.theme=theme.id;
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
 $('theme').setAttribute('aria-label','Theme: '+theme.name);
}
paintTheme();
requestAnimationFrame(()=>paintHeroDie(true));
motionPreference.addEventListener?.('change',()=>paintHeroDie());
$('theme').onclick=()=>{
 show('Choose a look','<div class="theme-list">'+themes.map(t=>'<button class="theme-card" data-theme-id="'+t.id+'" aria-pressed="'+(t.id===theme.id)+'" style="--swatch:'+t.swatch+';--mini-die:'+t.background+';--mini-ink:'+t.foreground+'"><span class="theme-mini" aria-hidden="true">20</span><span><strong>'+t.name+'</strong><small>'+t.desc+'</small></span></button>').join('')+'</div><label class="roll-preference"><input type="checkbox" id="lightRoll" '+(lightweight?'checked':'')+'> Use lightweight dice on all devices</label>');
};
$('modalBody').addEventListener('change',e=>{if(e.target.id==='lightRoll'){lightweight=e.target.checked;try{localStorage.setItem('roll-for-init.lightweight.v1',String(lightweight));}catch{}}});
$('modalBody').addEventListener('click',e=>{
 const option=e.target.closest('[data-theme-id]');
 if(!option)return;
 theme=getTheme(option.dataset.themeId);
 try{localStorage.setItem('roll-for-init.theme.v1',theme.id);}catch{}
 paintTheme();paintHeroDie();render();modal.close();
 $('announcement').textContent=theme.name+' theme selected.';
});
try{const data=JSON.parse(localStorage.getItem(key));if(data){saved={run:restoreRun(data),phase:data.phase==='result'&&data.moves.length?'result':'ticket'};}}catch{}
function updateCount(){const r=run??saved?.run;$('count').textContent=(r?.entries.length??0)+'/'+(r?.deck.length??10);}
function save(){
 saved={run,phase};updateCount();
 try{localStorage.setItem(key,JSON.stringify({seed:run.seed,config:run.config,phase,moves:run.entries.map(e=>({id:e.approach,assist:e.assist}))}));}catch{}
}
function controls(){ $('resume').hidden=!saved;$('resume').textContent=saved&&done(saved.run)?'Open previous shift':'Resume saved shift';updateCount(); }
controls();
function focusHeading(){box.querySelector('h2')?.focus({preventScroll:true});box.scrollIntoView({block:'start'});}
function enter(next,nextPhase='ticket'){if(mode()==='physics')preloadDice();run=next;phase=nextPhase;move=null;help=false;shown=true;board.hidden=true;box.hidden=false;save();render();focusHeading();}
function home(){parkDice();box.hidden=true;board.hidden=false;shown=false;paintHeroDie();controls();window.scrollTo(0,0);$('resume').focus({preventScroll:true});}
function show(title,body){$('modalTitle').textContent=title;$('modalBody').innerHTML=body;if(!modal.open)modal.showModal();}
$('closeModal').onclick=()=>modal.close();
$('start').onclick=()=>startRequest(false);
$('resume').onclick=()=>{if(saved)enter(saved.run,saved.phase);};
$('replay').onclick=()=>startRequest(true);
function startRequest(code){
 const incomplete=saved&&!done(saved.run);
 if(!incomplete&&!code)return viral.startFull();
 show(code?'Replay a shift':'Start over?', '<p>'+(incomplete?'Starting a different shift replaces the current save. Keep its code if you want to replay the same route.':'Enter a 12-character shift code to get the same tickets and dice.')+'</p><form id="startForm">'+(code?'<label for="seed">Shift code</label><input id="seed" name="seed" required maxlength="12" autocomplete="off" spellcheck="false" placeholder="A1B2C3D4E5F6">':'')+'<div class="action-bar"><button class="primary" type="submit">'+(code?'Clock in with code':'Replace save and clock in')+'</button></div><p id="formError" class="error" role="status"></p></form>');
 $('startForm').onsubmit=e=>{
  e.preventDefault();const seed=code?$('seed').value.trim():undefined;
  if(code&&!validSeed(seed)){$('formError').textContent='Enter 12 letters A–F or digits.';return;}
  modal.close();if(code)viral.startCode(seed);else viral.startFull();
 };
}
$('how').onclick=()=>show('Your first shift','<p>Dev sends you ten tickets, one at a time. Pick a response, then roll the d20. Meet the target after bonuses to succeed. A natural 20 always succeeds; a natural 1 always fails.</p><p class="face-detail">You can call Dev twice per shift for +3. Clean handoffs earn trust but don’t close a ticket. Quick fixes can earn more points and add more heat.</p><p class="face-detail">Your probation review considers points, trust and heat. Your browser saves the shift after every roll. A shift code recreates the route and dice.</p>');
function stats(){return '<div class="meters" aria-label="Shift scores"><span>POINTS <b>'+run.points+'</b></span><span>TRUST <b>'+run.trust+'</b></span><span>HEAT <b>'+run.heat+'</b></span></div>';}
function log(r){return r.entries.length?r.entries.map((e,i)=>'<div class="logrow"><strong>'+(i+1)+'. '+esc(e.title)+'</strong><p>'+esc(e.action)+' · '+esc(e.label)+' · D20 '+e.face+' + '+e.bonus+' = '+e.total+' vs '+e.target+'</p></div>').join(''):'<p>No resolved tickets yet.</p>';}
$('logbook').onclick=()=>{const r=run??saved?.run;show('Shift log',r?'<p>Shift code <strong>'+r.seed+'</strong></p>'+log(r):'<p>Clock in to start your incident record.</p>');};
function die(face='?'){
 return '<div class="dice-tray" role="img" aria-label="'+(face==='?'?'D20 ready':'D20 rolled '+face)+'"><div class="dice-viewport"><svg class="die3" viewBox="0 0 140 147" aria-hidden="true"><path class="die-edge" d="M70 5 126 34 135 100 70 141 5 100 14 34Z"/><path class="die-top" d="M70 5 40 49 14 34ZM70 5 100 49 126 34Z"/><path class="die-side" d="M14 34 40 49 5 100ZM126 34 100 49 135 100ZM5 100 40 49 70 112 70 141ZM135 100 100 49 70 112 70 141Z"/><path class="die-front" d="M70 5 40 49 100 49ZM40 49 70 112 100 49Z"/><path d="M70 5 40 49 5 100M70 5l30 44 35 51M14 34l26 15 30 63 30-63 26-15M40 49h60M5 100l65 12 65-12m-65 12v29" stroke="#121918" stroke-opacity=".35" stroke-width="1.3" fill="none"/><text x="70" y="81" text-anchor="middle">'+face+'</text></svg></div><div class="die-caption">'+(face==='?'?'Ready to roll':'d20 · '+face)+'</div></div>';
}
function progress(){
 const n=run.entries.length,total=run.deck.length;
 return '<div class="shift-head"><span class="shift-position"><strong>'+n+' of '+total+' resolved</strong><code>'+run.seed+'</code></span><span class="shift-tools"><button data-act="spectator" aria-pressed="'+document.documentElement.classList.contains('spectator')+'">Stream view</button><button data-act="desk">Back to desk</button></span></div><div class="shift-progress" role="progressbar" aria-label="Tickets resolved" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+n+'">'+Array.from({length:total},(_,i)=>'<span class="'+(i<n?'done':i===n?'current':'')+'"></span>').join('')+'</div>';
}
function render(){
 if(!shown||!run)return;
 parkDice();
 const top=progress();
 if(phase==='result'){
  const e=run.entries.at(-1);
  box.innerHTML=top+'<div class="card roll-result"><div class="stage verdict"><div class="verdict-heading"><span class="tag">Ticket '+run.entries.length+' of '+run.deck.length+' · Result</span><h2 tabindex="-1">Rolled '+e.face+' · '+esc(e.label.charAt(0)+e.label.slice(1).toLowerCase())+'</h2></div>'+die(e.face)+'<div class="verdict-detail"><p><strong>'+esc(e.title)+'</strong></p><p>'+esc(e.summary)+'</p><p class="score-note">You chose: '+esc(e.action)+'</p><div class="result '+(!e.points?'bad':'good')+'"><small>'+rollMath(e)+'</small><strong>+'+e.points+' points · +'+e.trust+' trust · +'+e.heat+' heat</strong></div><div class="action-bar"><button data-act="next" class="primary">'+(done(run)?(run.deck.length===10?'Read my probation review':'Read my shift review'):'Take the next ticket')+'</button><button data-act="ticketShare">Share this ticket</button></div></div></div>'+stats()+'</div>';return;
 }
 if(done(run)){
  const v=resultFor(run);
  const calls=run.entries.filter(e=>e.assist).length, handoffs=run.entries.filter(e=>e.approach==='handoff').length;
  box.innerHTML=top+'<div class="card"><div class="review-stamp">'+v.grade+'</div><div class="eyebrow">'+(run.deck.length===10?'DEV’S PROBATION REVIEW':'DEV’S SHORT-SHIFT REPORT')+'</div><h2 tabindex="-1">'+v.title+'</h2><p><strong>'+v.sub+'</strong></p>'+(run.deck.length===10?'<span class="tag">'+esc(award(run))+'</span>':'')+'<p>'+v.note+'</p>'+stats()+'<div class="result"><strong>'+v.closed+' of '+run.deck.length+' tickets closed</strong><p>'+handoffs+' handoff'+(handoffs===1?'':'s')+' · '+calls+' call'+(calls===1?'':'s')+' to your lead · '+run.entries.filter(e=>e.face===20).length+' natural 20s</p></div><div class="action-bar"><button data-act="reviewShare" class="primary">Share my review</button><button data-act="challenge">Send Same Shift Challenge</button><button data-act="compare">Compare results</button><button data-act="new">Clock in for a full shift</button><button data-act="copy">Copy shift code</button><span id="copyStatus" role="status"></span></div><details class="face-detail"><summary>Open the complete ticket record</summary>'+log(run)+'</details></div>';return;
 }
 const t=currentTicket(run),index=run.entries.length,[beat,line]=beats[index];
 const printer=run.config?.mode==='trial';
 const lead=printer?printerLead:run.config?.intro&&index===0?run.config.intro:line;
 box.innerHTML=top+'<aside class="huddle"><strong>DEV · '+(run.deck.length===10?beat:modeName(run.config?.mode).toUpperCase())+'</strong>'+esc(lead)+'</aside><div class="card"><div class="stage briefing"><div class="brief-heading"><span class="tag">Ticket '+(index+1)+' of '+run.deck.length+' / '+esc(t.desk)+'</span><h2 tabindex="-1">'+esc(t.title)+'</h2></div>'+die()+'<p class="brief-copy">'+esc(printer?printerBrief:t.brief)+'</p></div>'+stats()+'<h3 class="choice-title">What do you do?</h3><div class="shift-choices">'+approaches.map(a=>{
 const c=printer?printerChoice(a.id):null;
 const action=c?.action??(a.id==='careful'?t.safe:a.id==='bold'?t.bold:'Hand off to '+t.lead);
 return '<button class="shift-choice" data-move="'+a.id+'" aria-pressed="'+(move===a.id)+'">'+
  '<strong>'+esc(action)+'</strong><small>'+esc(c?.hint??a.hint)+' · +'+a.bonus+'</small></button>';
 }).join('')+'</div><div class="action-bar"><button class="primary" data-act="roll" '+(!move?'disabled':'')+'>Roll d20</button><button class="assist" data-act="help" aria-pressed="'+help+'" '+(run.help<1?'disabled':'')+'>Call Dev +3 ('+run.help+' left)</button><span class="score-note" id="target">Target '+t.difficulty+(move?' · bonus +'+(approaches.find(a=>a.id===move).bonus+(help?3:0)):'')+'</span></div></div>';
}
box.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.move){move=b.dataset.move;render();box.querySelector('[data-move="'+move+'"]').focus({preventScroll:true});return;}
 switch(b.dataset.act){
 case 'desk':return home();
 case 'spectator':return viral.spectator();
 case 'ticketShare':return viral.sharePanel(run,'ticket');
 case 'reviewShare':return viral.sharePanel(run,'review');
 case 'challenge':return viral.sharePanel(run,'invite');
 case 'compare':return viral.compare(run);
 case 'help':help=!help;render();box.querySelector('[data-act="help"]').focus({preventScroll:true});return;
 case 'next':phase='ticket';move=null;help=false;save();render();focusHeading();return;
 case 'new':return viral.startFull();
 case 'copy':{
   const seed=run.seed;try{await navigator.clipboard.writeText(seed);if($('copyStatus'))$('copyStatus').textContent='Copied '+seed;}
   catch{if($('copyStatus'))$('copyStatus').textContent='Shift code: '+seed;}return;
 }
 case 'roll':if(move)playRoll();return;
 }
});
function playRoll(){
 // Commit and paint the result before handing anything to a visual renderer.
 run=resolve(run,move,help);
 const entry=run.entries.at(-1);
 phase='result';save();render();
 const verdict=box.querySelector('.verdict h2');
 verdict?.focus({preventScroll:true});
 if(verdict && (verdict.getBoundingClientRect().top<12 || verdict.getBoundingClientRect().bottom>window.innerHeight))
  box.querySelector('.roll-result')?.scrollIntoView({block:'start',behavior:'instant'});
 $('announcement').textContent='Rolled '+entry.face+'. '+entry.label+'.';
 const slot=box.querySelector('.dice-viewport'),selected=theme,renderer=mode();
 if(renderer==='static'||!slot)return;
 requestAnimationFrame(()=>requestAnimationFrame(async ()=>{
  if(!slot.isConnected)return;
  try{
   if(renderer==='physics'&&await tumble(slot,entry.face,selected))return;
   if(slot.isConnected)portableRoll(slot,entry.face,selected);
  }catch{
   // If drawing fails, the committed result and the next-ticket button remain.
  }
 }));
}

viral=initVirality({show,start:enter,getRun:()=>run??saved?.run,getTheme:()=>theme});
