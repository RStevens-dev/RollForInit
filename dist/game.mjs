import {trialRollExplanation,firstBadgeHint,reviewDebrief} from './first-shift-copy.mjs?v=first-shift-1';
import {makeTicketRepro,readTicketRepro} from './ticket-repro.mjs?v=dice-gallery-1';
import {acceptsDeskCode,libraryTicketHash,qaReport} from './qa-mode.mjs';
import {ticketBrief,ticketOptions} from './ticket-options.mjs?v=chat-exit-2';
import {visitorBadgeKey,isInterview,awardVisitorBadge,retireTrialOffer,readVisitorBadge,badgeTicketLimit,badgeReturned,recordBadgeRoll,badgeReturnMatches,returnStory,syncBadgeDesk} from './visitor-badge.mjs?v=chat-exit-2';
import {ticketWriting,returnHandoff} from './ticket-writing.mjs';
import {keepsakeIllustration} from './keepsake-illustrations.mjs?v=studio-1';
import {diceProgressKey,diceChoiceKey,diceGoals,readDiceProgress,recordDiceProgress,pendingDice,availableDice,revealDice,diceGalleryStatus,diceReviewAwards,shouldDealGalaxy} from './dice-unlocks.mjs?v=dice-gallery-1';
import {galaxyTicketId,galaxyTicket} from './galaxy-ticket.mjs';
import {projectedTexture} from './die-textures.mjs?v=dice-gallery-1';
import {styleProgressKey,styleChoiceKey,unlockTarget,countsFor,readStyleProgress,recordStyleProgress,pendingStyles,revealStyles,availableStyles} from './desk-unlocks.mjs?v=chat-exit-2';
import {deskStyleNames,deskLimit,deskKey,visitorBadgeItem,items,cleanDesk,enabled,offerFor,effects,moveForItem,settleDesk,acceptItem,dueDebt} from './keepsakes.mjs?v=active-badge-1';
import {emptyCallbackQueue,rememberCallbacks} from './callback-queue.mjs?v=chat-exit-2';
import {linkedUpdate,linkedTicket,nextLinkedTicket} from './ticket-chains.mjs?v=chat-exit-2';
import {officeContext,localSetting,timeAwareBrief} from './office-clock.mjs?v=office-story-1';
import {lastTicketPayoff,sceneFollowUp} from './shift-finale.mjs?v=chat-exit-2';
import {firstFullTrialIntro,openingBrief} from './trial-callbacks.mjs?v=office-story-1';
import {classicTrialId} from './trial-bank.mjs?v=trial-tickets-1';
import {printerBrief,printerLead,rollMath,trialOffer} from './printer-trial.mjs?v=office-story-1';
import {initVirality} from './viral-ui.mjs?v=share-preview-1';
import {done,modeName,resultFor,playable,restoreRun,movesOf} from './viral-runs.mjs?v=chat-exit-2';
import {award} from './viral-content.mjs';
import {themes} from './themes.mjs?v=hero-d20-1';
import {portableRoll,settledDie} from './portable-d20.mjs?v=dice-gallery-1';
import {rollCue,priorWarnings} from './roll-stage.mjs?v=stamp-1';
import {shiftOverview,progressSegments,deskFocus,ticketDisposition} from './desk-status.mjs?v=queue-counts-1';
import {currentRules,probationLimit,formattedShiftCode,readShiftCode} from './probation.mjs?v=chat-exit-2';
import {dailySeed,fridaySeed} from './challenge.mjs?v=share-preview-1';
import {beats,currentTicket,resolve,resolveTestRoll,testFaces} from './engine.mjs?v=chat-exit-2';
const $=id=>document.getElementById(id), box=$('run'), board=$('board'), modal=$('modal');
import {readDesk,writeDesk,slotFor,slotState,sameShift} from './shift-saves.mjs?v=chat-exit-2';
let viral;
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let run=null,saved=null,phase='ticket',move=null,help=false,shown=false;
let testSession=null,forcedFace=null,armed=null,lastDeskAward='',testCheckpoint=null,qaLab=null,refreshLab=null;
let desk=cleanDesk();
let styleProgress=readStyleProgress(),deskStyle='professional',styleNotice=null;
let diceProgress=readDiceProgress();
try{
 desk=cleanDesk(JSON.parse(localStorage.getItem(deskKey)));
 diceProgress=readDiceProgress(JSON.parse(localStorage.getItem(diceProgressKey)));
 styleProgress=readStyleProgress(JSON.parse(localStorage.getItem(styleProgressKey)));
 const prior=localStorage.getItem(styleChoiceKey);
 if(availableStyles(styleProgress).includes(prior))deskStyle=prior;
}catch{}
const writeKeepsakes=()=>{if(!testSession)try{localStorage.setItem(deskKey,JSON.stringify(desk));}catch{}};
const setStyleProgress=next=>{
 if(testSession||next===styleProgress)return;
 styleProgress=next;
 try{localStorage.setItem(styleProgressKey,JSON.stringify(next));}catch{}
};
document.documentElement.dataset.deskStyle=deskStyle;
function styleChoices(){
 const choices=availableStyles(styleProgress);
 return choices.length===1?'':'<h3>Desk style</h3><div class="desk-style-options" role="group" aria-label="Desk style">'+choices.map(id=>'<button type="button" data-desk-style-choice="'+id+'" aria-pressed="'+(id===deskStyle)+'">'+esc(deskStyleNames[id])+'</button>').join('')+'</div>';
}
function pickDeskStyle(id){
 if(!availableStyles(styleProgress).includes(id))return false;
 deskStyle=id;document.documentElement.dataset.deskStyle=id;
 try{localStorage.setItem(styleChoiceKey,id);}catch{}
 render();
 $('announcement').textContent=deskStyleNames[id]+' desk selected.';
 return true;
}
const diceFinishes=Object.fromEntries(themes.map(t=>[t.id,{...t,texture:diceGoals[t.id]?.texture}]));
diceFinishes.night={...diceFinishes.night,name:'Office Resin',desc:'Standard-issue terracotta',background:'#a6533e',foreground:'#fff1d7',edge:'#542b26'};
diceFinishes.amber={...diceFinishes.amber,background:'#9c581f',foreground:'#fff6cf',edge:'#4b2313',desc:'Translucent amber with resin wisps'};
diceFinishes.helpdesk={...diceFinishes.helpdesk,background:'#086665',foreground:'#fff5dd',name:'Teal Speckle',desc:'Speckled teal recycled plastic'};
diceFinishes.red={...diceFinishes.red,background:'#982934',desc:'Scuffed red enamel on metal'};
diceFinishes.blueprint={...diceFinishes.blueprint,background:'#214e8f',desc:'Matte cobalt drafting stock'};
diceFinishes.galaxy={id:'galaxy',name:'Galaxy',desc:'Midnight resin, violet nebula and silver stars',background:'#39316d',foreground:'#fff4e2',edge:'#1e1738',texture:'galaxy',swatch:'#623d9f'};
const liveDieTheme=()=>theme;
const setDiceProgress=next=>{
 if(testSession||next===diceProgress)return;
 diceProgress=next;
 try{localStorage.setItem(diceProgressKey,JSON.stringify(next));}catch{}
};
const deskImage=id=>keepsakeIllustration(id,deskStyle);
const debtLine=id=>items[id]?.callback??'The desk favor you owe has come back around.';
let theme=diceFinishes.night,lightweight=false,skipMotion=false;
try{lightweight=localStorage.getItem('roll-for-init.lightweight.v1')==='true';}catch{}
try{const prior=localStorage.getItem(diceChoiceKey);if(availableDice(diceProgress).includes(prior))theme=diceFinishes[prior];skipMotion=localStorage.getItem('roll-for-init.skip-roll.v1')==='true';}catch{}
const dieColors=t=>({'front':t.background,'side':'color-mix(in srgb,'+t.background+' '+(t.texture==='grid'?89:77)+'%,#000)','top':'color-mix(in srgb,'+t.background+' '+(t.texture==='grid'?92:t.texture==='resin'?68:82)+'%,#fff)','edge':t.edge,'text':t.foreground});
const diePalette=t=>Object.entries(dieColors(t)).map(([name,value])=>'--die-'+name+':'+value).join(';');
function paintTheme(){
 document.documentElement.dataset.theme='night';
 for(const [k,v] of Object.entries(dieColors(theme)))document.documentElement.style.setProperty('--die-'+k,v);
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
 $('theme').setAttribute('aria-label','Preferences: '+theme.name);
}
function equipDie(id){
 if(testSession||!availableDice(diceProgress).includes(id))return false;
 theme=diceFinishes[id];
 try{localStorage.setItem(diceChoiceKey,id);}catch{}
 paintTheme();
 $('announcement').textContent=theme.name+' die equipped.';
 return true;
}
function updateDiceGallery(face=16){
 const select=$('diceFinish'),t=diceFinishes[select.value],stage=$('diceGalleryStage');
 stage.style.cssText=diePalette(t);
 // The gallery owns its own tray. These throws never enter the game engine or save.
 stage.innerHTML='<div class="throw-track"></div>'+die(face,true,false,false,t);
 const status=diceGalleryStatus(diceProgress,t.id,theme.id);
 $('diceFinishDetails').textContent=t.desc+'. '+status.text;
 const equip=$('equipGalleryDie');
 equip.hidden=!status.canEquip;
 equip.textContent='Equip '+t.name;
}
paintTheme();
$('theme').onclick=()=>{
 if(testSession)return;
 show('Appearance',styleChoices()+'<section class="dice-gallery" aria-labelledby="diceGalleryTitle"><h3 id="diceGalleryTitle">Dice finishes</h3><p>Try any finish here. Test rolls don’t count toward your shift.</p><label for="diceFinish">Choose a finish</label><select id="diceFinish" aria-describedby="diceFinishDetails">'+Object.values(diceFinishes).map(t=>'<option value="'+t.id+'" '+(t.id===theme.id?'selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select><p id="diceFinishDetails" aria-live="polite"></p><div id="diceGalleryStage" class="throw-stage dice-gallery-stage" data-kind="standard" aria-hidden="true"></div><div class="dice-gallery-actions"><button type="button" data-preview-die>Test roll</button><button type="button" id="equipGalleryDie" hidden></button><span id="diceGalleryResult" role="status"></span></div></section><label class="roll-preference"><input type="checkbox" id="lightRoll" '+(lightweight?'checked':'')+'> Use simpler dice graphics</label><label class="roll-preference"><input type="checkbox" id="skipRoll" '+(skipMotion?'checked':'')+'> Skip roll animation</label>');
 updateDiceGallery();
};
$('modalBody').addEventListener('change',e=>{
 if(e.target.id==='diceFinish'){$('diceGalleryResult').textContent='';updateDiceGallery();return;}
 if(e.target.id==='lightRoll'){lightweight=e.target.checked;try{localStorage.setItem('roll-for-init.lightweight.v1',String(lightweight));}catch{}}
 if(e.target.id==='skipRoll'){skipMotion=e.target.checked;try{localStorage.setItem('roll-for-init.skip-roll.v1',String(skipMotion));}catch{}}
 if($('diceGalleryStage')){$('diceGalleryResult').textContent='';updateDiceGallery();}
});
$('modalBody').addEventListener('click',e=>{
 if(e.target.closest('[data-preview-die]')){
  const t=diceFinishes[$('diceFinish').value],face=1+Math.floor(Math.random()*20);
  updateDiceGallery(face);
  const slot=$('diceGalleryStage').querySelector('.dice-viewport'),status=$('diceGalleryResult');
  status.textContent='Rolling…';
  const land=()=>{if(slot.isConnected&&modal.open)status.textContent=t.name+' rolled '+face+'.';};
  const staticOnly=skipMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{if(!staticOnly&&portableRoll(slot,face,t,{duration:700,kind:'standard',simple:lightweight,onLand:land}))return;}catch{}
  land();
  return;
 }
 if(e.target.closest('#equipGalleryDie')){
  const select=$('diceFinish');
  if(equipDie(select.value)){updateDiceGallery();render();select.focus();}
  return;
 }
 const appearance=e.target.closest('[data-desk-style-choice]');
 if(appearance&&pickDeskStyle(appearance.dataset.deskStyleChoice)){
  $('modalBody').querySelectorAll('[data-desk-style-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===appearance)));
 }
});
let slots=new Map(),office=emptyCallbackQueue();
try{
 const desk=readDesk(localStorage);slots=desk.slots;office=desk.office;
 saved=slots.get(desk.active)??null;
 for(const row of slots.values()){setStyleProgress(recordStyleProgress(styleProgress,row.run));setDiceProgress(recordDiceProgress(diceProgress,row.run));}
 if(slotState(saved)!=='resume')saved=[...slots.values()].reverse().find(s=>slotState(s)==='resume')??saved;
}catch{}
let visitorBadge=awardVisitorBadge(null,slots.get('trial')?.run);
try{visitorBadge=readVisitorBadge(localStorage,slots.get('trial'));}catch{}
const persistBadge=()=>{if(!testSession&&visitorBadge)try{localStorage.setItem(visitorBadgeKey,JSON.stringify(visitorBadge));}catch{}};
function syncBadgeInventory(){
 const next=syncBadgeDesk(desk,currentVisitorBadge());
 if(next!==desk){desk=next;writeKeepsakes();}
}
const currentVisitorBadge=()=>testSession?qaLab?.badge??null:visitorBadge;
const badgeLabel=badge=>badgeReturned(badge)?'Badge return receipt':'Visitor Badge';
const badgeStatus=badge=>badgeReturned(badge)?'Returned to reception.':Math.max(0,badgeTicketLimit-badge.tickets.length)+
 ' Full Shift ticket'+(badgeTicketLimit-badge.tickets.length===1?'':'s')+' left before reception takes it back.';
function visitorBadgePanel(badge=currentVisitorBadge()){
 const returned=badgeReturned(badge);
 return '<div class="visitor-badge-panel">'+deskImage(visitorBadgeItem)+'<div><strong>'+badgeLabel(badge)+'</strong><p>'+
 esc(returned?returnStory:items[visitorBadgeItem].story)+'</p>'+(!returned?'<p class="badge-perk">'+(badge.used?'Bonus already used.':'<strong>One-time perk:</strong> +2 on one ordinary Full Shift roll.')+'</p>':'')+'<small>'+esc(badgeStatus(badge))+'</small></div></div>';
}
function showVisitorBadge(){
 const badge=currentVisitorBadge();
 if(!badge)return;
 if(desk.held.includes(visitorBadgeItem)&&!badgeReturned(badge))return openKeepsakes(visitorBadgeItem);
 const waiting=!badgeReturned(badge);
 const replace=waiting?'<p>The badge takes one slot. Replace an item only if you want to use it.</p><div class="desk-item-list">'+
  desk.held.map(id=>'<button type="button" data-place-badge="'+id+'">Replace '+esc(items[id].name)+'</button>').join('')+'</div>':'';
 show(badgeLabel(badge),visitorBadgePanel(badge)+replace,!!testSession);
 for(const button of $('modalBody').querySelectorAll('[data-place-badge]'))button.onclick=()=>{
  const old=button.dataset.placeBadge;
  if(!desk.held.includes(old))return;
  desk=syncBadgeDesk(desk,badge,old);
  if(armed===old){armed=null;save();}
  writeKeepsakes();modal.close();
  if(shown){render();box.querySelector('[data-act=keepsakes]')?.focus();}
  else{controls();$('visitorBadge').focus();}
 };
}
syncBadgeInventory();persistBadge();
$('visitorBadge').onclick=showVisitorBadge;
const menu=$('menuToggle'), sidebar=$('sidebar'), narrow=matchMedia('(max-width: 820px)'), desktopDesk=matchMedia('(min-width: 970px)');
desktopDesk.addEventListener('change',()=>{
 const screen=box.querySelector('.crt-screen-content');
 if(screen)configureScreen(screen);
 if(sidebar.contains(document.activeElement)&&!sidebar.getClientRects().length)menu.focus();
});
function closeMenu(restoreFocus=false){
 sidebar.classList.remove('open');
 menu.setAttribute('aria-expanded','false');
 if(restoreFocus&&(narrow.matches||document.documentElement.classList.contains('on-crt')))menu.focus();
}
menu.onclick=()=>{
 if(testSession)return;
 const open=sidebar.classList.toggle('open');
 menu.setAttribute('aria-expanded',String(open));
 if(open)sidebar.querySelector('[aria-current],nav button')?.focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&sidebar.classList.contains('open')&&!modal.open){e.preventDefault();closeMenu(true);}
});
narrow.addEventListener?.('change',()=>closeMenu(narrow.matches&&sidebar.contains(document.activeElement)));
function updateCount(){
 const r=run??saved?.run,s=shiftOverview(r);
 $('count').parentElement.hidden=!r||!shown&&deskFocus(r,saved?.phase)==='after-shift';
 $('count').value=s.attempted+'/'+s.total;
 $('metricDone').textContent=s.attempted+' of '+s.total;
 $('metricClosed').textContent=s.closed;
 $('metricRemaining').textContent=s.remaining;
 $('metricState').textContent=s.state;
 $('metricMode').textContent=modeName(r?.config?.mode??'full');
 const bar=$('deskProgress');
 bar.setAttribute('aria-valuemax',s.total);
 bar.setAttribute('aria-valuenow',s.attempted);
 bar.setAttribute('aria-valuetext',s.attempted+' of '+s.total+' attempted; '+s.closed+' closed');
 bar.innerHTML=progressSegments(s.attempted,s.total).map(c=>'<span class="'+c+'"></span>').join('');
}
function save(){
 if(testSession){updateCount();return;}
 saved={run,phase,move,help,armed};updateCount();
 const key=slotFor(run);slots.delete(key);slots.set(key,saved);
 try{writeDesk(localStorage,slots,key,office);}catch{}
 visitorBadge=awardVisitorBadge(visitorBadge,run);syncBadgeInventory();persistBadge();
}
const sentence=s=>s.charAt(0)+s.slice(1).toLowerCase();
const lanes={
 full:{name:'Full Shift',cta:'Start a Full Shift',body:'Ten tickets, one performance review. The route changes every shift.'},
 daily:{name:'Daily Shift',cta:'Play today’s Daily Shift',body:'Ten shared tickets. A new queue every day.'},
 friday:{name:'Friday at 4:57',cta:'Play Friday at 4:57',body:'Three quick tickets. A new queue each Friday.'}
};
function laneKey(action){return action==='full'?'full':slotFor({seed:action==='daily'?dailySeed():fridaySeed(),config:{mode:action,rules:currentRules}});}
function recommendation(r){
 const unfinished=[...slots.values()].reverse().find(s=>s.run!==r&&!s.run.config.trialReplay&&slotState(s)==='resume');
 if(unfinished){
  const name=modeName(unfinished.run.config.mode);
  return {entry:unfinished,name,cta:'Resume '+name,body:'Pick up where you left off.',start:()=>resume(unfinished)};
 }
 return {...lanes.full,cta:'Roll into the next shift',start:()=>openLane('full',{newFull:true})};
}
function launchAssignment(r){recommendation(r).start();}
function openLane(action,{newFull=false}={}){
 const entry=slots.get(laneKey(action));
 if(entry&&!(action==='full'&&newFull&&slotState(entry)==='review'))return resume(entry);
 if(action==='full')return startRequest(false);
 viral.startScheduled(action);
}
function updateAssignments(fresh,next){
 const mainKeys=new Set();
 for(const [action,lane] of Object.entries(lanes)){
  const key=laneKey(action),entry=slots.get(key),state=slotState(entry);
  mainKeys.add(key);
  const isFeatured=!!next?.entry&&entry===next.entry;
  const alreadyOnSlip=state==='review'&&entry===saved&&!retireTrialOffer(saved)&&!!next;
  if(action==='full'){
   $('fullAssignment').hidden=fresh||isFeatured||!!next&&!next.entry&&(state==='new'||alreadyOnSlip);
   $('anotherFull').hidden=state!=='review'||!!next&&!next.entry;
  }else{
   $(action+'Assignment').hidden=isFeatured||alreadyOnSlip;
  }
  $(action+'Status').textContent=state==='new'?lane.body:state==='review'?(action==='daily'?'Today’s review is filed.':action==='friday'?'This week’s review is filed.':'Your last review is filed.'):modeName(entry.run.config.mode)+' saved · '+entry.run.entries.length+' of '+entry.run.deck.length+' attempted';
  $(action).textContent=state==='resume'?'Resume '+lane.name:state==='review'?'View '+lane.name+' review':lane.cta;
 }
 const list=$('otherSaves');
 const extras=[...slots.entries()].reverse().filter(([key,entry])=>!mainKeys.has(key)&&entry!==saved&&entry!==next?.entry&&slotState(entry)==='resume');
 list.hidden=!extras.length;list.replaceChildren();
 if(extras.length){
  const heading=document.createElement('h2');heading.textContent='Other unfinished shifts';list.append(heading);
  for(const [,entry] of extras){
   const b=document.createElement('button');
   b.textContent='Resume '+(entry.run.config.title||modeName(entry.run.config.mode))+' ('+entry.run.entries.length+' of '+entry.run.deck.length+' attempted)';
   b.onclick=()=>resume(entry);list.append(b);
  }
 }
}
function controls(){
 const r=saved?.run,retired=retireTrialOffer(saved),fresh=!visitorBadge&&(!r||(retired&&r.config.trialReplay&&!slots.get('trial')&&slots.size===1));
 const focus=fresh?'onboarding':r?deskFocus(r,saved?.phase):'after-shift',active=focus==='resume';
 const next=focus==='after-shift'?recommendation(r):null;
 const card=$('ticketAssignment');
 card.dataset.focus=focus;board.dataset.deskView=focus;
 $('hiringVisual').hidden=!fresh;
 $('sidebarRole').textContent=fresh?'Applicant':'On the roster';
 $('overviewStatus').hidden=!active;
 $('lastShiftSlip').hidden=!next||!r;
 $('lastShiftReview').hidden=retired;
 $('assignmentsTitle').textContent=next?'Other shifts':'Choose a shift';
 $('visitorBadge').hidden=!visitorBadge;
 $('visitorBadge').textContent=badgeReturned(visitorBadge)?'View badge return receipt':'View Visitor Badge';
 $('deskWarning').innerHTML=active?warning(r):'';
 $('trial').hidden=!fresh;$('start').hidden=!fresh;$('resume').hidden=!active;$('suggested').hidden=focus!=='after-shift';
 $('queueFull').hidden=fresh||!!next&&!next.entry;
 $('resume').classList.toggle('primary',active);
 $('focusIcon').setAttribute('href',fresh?'#i-printer':active?'#i-ticket':'#i-check');
 if(active){
  const atResult=saved.phase==='result',end=done(r),entry=r.entries.at(-1),ticket=atResult?null:currentTicket(r);
  $('deskKicker').textContent='Service desk / Your shift';
  $('title').textContent='Back on the clock.';
  $('deskIntro').textContent=returnHandoff(r)||'Pick up where you left off. Your shift is saved on this device.';
  $('focusLabel').textContent=atResult?(end?'Final roll recorded':'Result ready'):'Next in your queue';
  $('trialTitle').textContent=atResult?entry.title:ticket.title;
  $('focusMeta').textContent=modeName(r.config?.mode)+' · Ticket '+(atResult?r.entries.length:r.entries.length+1)+' of '+r.deck.length+(ticket?' · '+ticket.desk:'');
  $('focusCopy').textContent=atResult?'Rolled '+entry.face+' · '+ticketDisposition(entry)+'.':r.config?.mode==='trial'&&ticket.id===classicTrialId?timeAwareBrief(r.config,ticket,printerBrief):ticket.brief;
  $('resume').textContent=atResult?(end?(r.config.mode==='trial'?'Read trial result':'Read shift review'):'Resume at last result'):'Resume shift';
 }else if(next){
  const review=r?resultFor(r):null,interviewDone=!r||isInterview(r);
  $('deskKicker').textContent='Service desk / Off the clock';
  $('title').textContent=interviewDone?'Interview complete.':r.ended?'Shift ended early.':'Shift complete.';
  $('deskIntro').textContent=next.entry?'You still have a shift in progress.':'Your next queue is ready when you are.';
  $('focusLabel').textContent=next.entry?'In progress':'Up next';
  $('trialTitle').textContent=next.name;
  $('focusMeta').textContent='';
  $('focusCopy').textContent=next.entry?'Your ticket and any response you picked are saved.':'Ten new tickets. A fresh performance review.';
  $('suggested').innerHTML=nextShiftDie()+'<span>'+esc(next.cta)+'</span>';
  if(r){
   const {attempted,total,closed}=shiftOverview(r);
   $('lastShiftText').textContent=modeName(r.config.mode)+' · '+attempted+'/'+total+' attempted · '+closed+' closed'+(interviewDone?'':' · '+review.title);
  }
 }else{
  $('deskKicker').textContent='NOW HIRING / IT SUPPORT';
  $('title').textContent='No Experience Preferred';
  $('deskIntro').textContent='Ten tickets. One d20. Try to get hired.';
  $('focusLabel').textContent='Open role';
  $('trialTitle').textContent='IT Support Trainee';
  $('focusMeta').textContent='Immediate start. Your first ticket is already waiting.';
  $('focusCopy').textContent='Your interview is one surprise support ticket. Pick a response and roll a d20. Then take the full shift to try for a permanent badge.';
 }
 updateAssignments(fresh,next);updateCount();
}
controls();
function syncNavigation(playing){
 $('currentView').textContent=testSession?'Test shift':playing?'Service tickets':'Overview';
 $(playing?'overviewNav':'ticketsNav').removeAttribute('aria-current');
 $(playing?'ticketsNav':'overviewNav').setAttribute('aria-current','page');
}
function focusHeading(){
 const heading=box.querySelector('h2');
 if(!heading)return false;
 $('play').scrollTop=0;
 const screen=heading.closest('.crt-screen-content');if(screen)screen.scrollTop=0;
 window.scrollTo(0,0);
 heading.focus({preventScroll:true});
 heading.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 return document.activeElement===heading;
}
document.querySelector('.skip').addEventListener('click',e=>{
 e.preventDefault();
 // Preserve the shared hash while skipping navigation.
 if(shown&&focusHeading())return;
 $('title').focus();
});
function enter(next,nextPhase='ticket',draft={}){
 if(testSession)return;
 run=next;phase=nextPhase;move=draft.move??null;help=draft.help??false;armed=draft.armed??null;shown=true;board.hidden=true;box.hidden=false;
 if(!testSession)$('sidebarRole').textContent='On the roster';
 closeMenu();syncNavigation(true);save();render();focusHeading();
}
function home(target='title'){
 if(testSession){exitTest();return;}
 box.hidden=true;board.hidden=false;shown=false;document.documentElement.classList.remove('on-review','on-crt');$('shiftPageTitle').hidden=true;$('editTestFace').hidden=true;controls();syncNavigation(false);closeMenu();
 const destination=$(target);destination.focus({preventScroll:true});
 if(target==='title')window.scrollTo(0,0);else destination.scrollIntoView({block:'nearest'});
}
$('overviewNav').onclick=()=>home();
$('ticketsNav').onclick=()=>{
 if(shown){closeMenu();focusHeading();}
 else if(saved&&deskFocus(saved.run,saved.phase)==='resume')resume(saved);
 else home('ticketAssignment');
};
$('anotherFull').onclick=()=>openLane('full',{newFull:true});
for(const action of Object.keys(lanes))$(action).onclick=()=>openLane(action);
sidebar.querySelectorAll('[data-queue]').forEach(b=>b.onclick=()=>openLane(b.dataset.queue));
const testPanel=$('testPanel'),testButtons=$('testFaces');
const libraryURL=new URL('./content-library/',import.meta.url);
$('qaLibrary').href=libraryURL;
testButtons.innerHTML=testFaces.map(face=>'<button type="button" data-force="'+face+'" aria-label="Force '+face+'" aria-pressed="false">'+face+'</button>').join('');
function updateQATicket(){
 if(!testSession)return;
 const id=phase==='ticket'&&!done(run)?currentTicket(run)?.id:run.entries.at(-1)?.id;
 const href=libraryTicketHash(id,run.config.mode);
 $('qaCurrentTicket').hidden=!href;
 $('qaCurrentTicket').href=libraryURL.href+href;
 $('qaReport').value=qaReport(run,phase,id,forcedFace)+(qaLab?'\nScenario: '+qaLab.label:'');
 $('retryTestTicket').disabled=!testCheckpoint;
}
function setForce(face){
 forcedFace=face;
 testButtons.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.force)===face)));
 $('clearTestFace').disabled=face===null;
 $('testStatus').textContent=face===null?'No face selected. The next roll is normal.':'Next roll is set to '+face+'.';
 updateQATicket();
}
testButtons.onclick=e=>{const pick=e.target.closest('[data-force]');if(testSession&&pick)setForce(Number(pick.dataset.force));};
$('clearTestFace').onclick=()=>{testButtons.querySelector('button[aria-pressed=true]')?.focus();setForce(null);};
async function openQA(){
 if(!testSession||testPanel.open)return;
 updateQATicket();
 $('qaCopyStatus').textContent='';
 testPanel.showModal();
 testPanel.scrollTop=0;
 $('testTitle').focus();
 if(!refreshLab){
  const root=$('qaLab');
  root.textContent='Loading scenario tools…';
  try{
   const {mountLab}=await import('./qa-lab-ui.mjs?v=dice-gallery-1');
   if(!testSession)return;
   refreshLab??=mountLab(root,{
    state:()=>({run,phase,desk}),
    load:loadQAScenario,
    setDesk:(next,sacrifice)=>{
     if(!testSession)return;
     desk=next;armed=sacrifice;
     run={...run,config:{...run.config,keepsakes:true}};
     testPanel.close();render();focusHeading();
    }
   });
  }catch{root.textContent='Scenario tools couldn’t load. Close and reopen QA tools to retry.';}
 }
 refreshLab?.();
}
function loadQAScenario(next){
 if(!testSession||!next)return;
 if(testPanel.open)testPanel.close();
 ({run,desk,lab:qaLab}=next);
 syncBadgeInventory();
 phase='ticket';move=null;help=false;armed=null;
 testCheckpoint=null;lastDeskAward='';setForce(null);updateCount();render();focusHeading();
}
function copyRepro(target,status){
 let code;
 try{code=makeTicketRepro({
  run,phase,move,help,armed,desk,forcedFace,
  badge:testSession?qaLab?.badge:visitorBadge,
  diceProgress:testSession?qaLab?.dice:diceProgress,
  appearance:{style:deskStyle,die:theme.id,simple:lightweight,skipMotion}
 });}catch{status.textContent='Couldn’t create a repro code for this ticket.';return;}
 target.hidden=false;target.value=code;
 if(navigator.clipboard?.writeText){
  navigator.clipboard.writeText(code).then(()=>{status.textContent='Repro code copied. Paste it into your bug report.';},()=>showReproText(target,status,code));
 }else showReproText(target,status,code);
}
function showReproText(target,status,code){
 target.hidden=false;target.value=code;target.focus();target.select();
 status.textContent='Repro code selected. Use your device’s copy command.';
}
function requestQA(){
 if(testSession)return openQA();
 show('Ticket menu','<div class="action-bar"><button type="button" id="ticketCopyRepro">Copy repro</button></div><p>Copies this shift’s ticket state and display settings. It does not include other saves or account details.</p><textarea id="ticketReproText" aria-label="Repro code to copy" readonly rows="3" hidden></textarea><p id="ticketReproStatus" role="status"></p><form id="qaUnlock"><label for="deskCode">Desk code</label><input id="deskCode" type="text" required autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="48"><div class="action-bar"><button type="submit">Open utilities</button></div><p id="qaError" class="error" role="status"></p></form>');
 $('ticketCopyRepro').onclick=()=>copyRepro($('ticketReproText'),$('ticketReproStatus'));
 const field=$('deskCode');
 field.focus();
 $('qaUnlock').onsubmit=e=>{
  e.preventDefault();
  if(!acceptsDeskCode(field.value)){
   field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','qaError');
   $('qaError').textContent='That desk code doesn’t match.';field.focus();return;
  }
  field.value='';modal.close();startTest();openQA();
 };
}
function resetTest(){
 if(!testSession)return;
 if(testPanel.open)testPanel.close();
 loadQAScenario({run:playable({rules:currentRules,wild:true,queue:true,wildEdition:2,keepsakes:true,queueOwned:true,carry:office,setting:localSetting()}),desk:cleanDesk(testSession.desk),lab:null});
}
function startTest(){
 if(testSession)return;
 testSession={run,phase,move,help,shown,armed,desk,lastDeskAward,deskStyle,theme,lightweight,skipMotion};
 // Only the sandbox mutates the copied run or inventory. Nothing survives reload.
 run=structuredClone(run);desk=cleanDesk(desk);testCheckpoint=null;
 qaLab=visitorBadge?{label:'Current shift copy',badge:structuredClone(visitorBadge),dice:null}:null;
 testPanel.hidden=false;
 sidebar.inert=true;menu.disabled=true;
 closeMenu();syncNavigation(true);
 updateCount();render();
}
function exitTest(){
 if(!testSession)return;
 if(testPanel.open)testPanel.close();
 ({run,phase,move,help,shown,armed,desk,lastDeskAward,deskStyle,theme,lightweight,skipMotion}=testSession);testSession=null;testCheckpoint=null;qaLab=null;
 testPanel.hidden=true;
 document.documentElement.dataset.deskStyle=deskStyle;paintTheme();
 setForce(null);
 sidebar.inert=false;menu.disabled=false;
 box.hidden=!shown;board.hidden=shown;syncNavigation(shown);controls();render();
 const trigger=box.querySelector('[data-act="ticketUtilities"]');
 if(trigger)trigger.focus();else focusHeading();
}
$('editTestFace').onclick=openQA;
$('returnToTicket').onclick=()=>{testPanel.close();focusHeading();};
$('freshTestShift').onclick=resetTest;
$('exitQA').onclick=exitTest;
$('retryTestTicket').onclick=()=>{
 if(!testSession||!testCheckpoint)return;
 testPanel.close();
 ({run,move,help,armed,desk,lastDeskAward,qaLab}=testCheckpoint);
 testCheckpoint=null;phase='ticket';setForce(null);updateCount();render();focusHeading();
};
$('qaCopyRepro').onclick=()=>copyRepro($('qaReproInput'),$('qaReproCopyStatus'));
$('qaLoadRepro').onsubmit=e=>{
 e.preventDefault();
 if(!testSession)return;
 const input=$('qaReproInput'),status=$('qaReproError');
 let snapshot;
 try{snapshot=readTicketRepro(input.value);}
 catch{input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby','qaReproError');
  status.textContent='That repro code is invalid or uses an unsupported version.';input.focus();return;}
 input.value='';status.textContent='';input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
 testPanel.close();
 ({run,phase,move,help,armed,desk,lab:qaLab}=snapshot);
 syncBadgeInventory();
 const {style,die,simple,skipMotion:skip}=snapshot.appearance;
 deskStyle=style;theme=diceFinishes[die];lightweight=simple;skipMotion=skip;
 document.documentElement.dataset.deskStyle=deskStyle;paintTheme();
 testCheckpoint=null;lastDeskAward='';setForce(snapshot.forcedFace);updateCount();render();focusHeading();
};
$('copyQAReport').onclick=async()=>{
 const report=$('qaReport');
 try{await navigator.clipboard.writeText(report.value);$('qaCopyStatus').textContent='Report copied.';}
 catch{report.focus();report.select();$('qaCopyStatus').textContent='Report selected. Use your device’s copy command.';}
};

let dialogInvoker=null;
function show(title,body,testing=false){
 if(testSession&&!testing)return;
 if(!modal.open)dialogInvoker=document.activeElement;
 if(sidebar.classList.contains('open'))closeMenu(true);
 $('modalTitle').textContent=title;$('modalBody').innerHTML=body;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('modalTitle').focus({preventScroll:true});
}
$('closeModal').onclick=()=>modal.close();
modal.addEventListener('close',()=>{
 const isVisible=el=>el?.isConnected&&el.getClientRects().length>0;
 if(isVisible(document.activeElement)&&document.activeElement!==document.body)return;
 const target=isVisible(dialogInvoker)?dialogInvoker:isVisible(menu)?menu:(!box.hidden?box.querySelector('h2'):$('title'));
 target?.focus();
});
$('start').onclick=$('queueFull').onclick=()=>startRequest(false);
$('suggested').onclick=()=>launchAssignment(saved?.run);
$('lastShiftReview').onclick=()=>{if(saved&&done(saved.run))resume(saved,{review:true});};
function resume(entry=saved,{review=false}={}){
 if(!entry)return;
 enter(entry.run,review?'ticket':entry.phase,entry);
}
$('resume').onclick=()=>resume(saved,{review:!!saved&&done(saved.run)});
$('replay').onclick=()=>startRequest(true);
function startRequest(code){
 if(!code)return viral.startFull(firstFullTrialIntro(slots.get('trial'),slots.get('full')),office);
 show('Replay a shift','<p>Paste a shift code to replay the route and dice. For a shift with carryover cases, use its exact replay link.</p><form id="startForm"><label for="seed">Shift code</label><input id="seed" name="seed" required maxlength="15" autocomplete="off" spellcheck="false" placeholder="P6-A1B2C3D4E5F6"><div class="action-bar"><button class="primary" type="submit">Clock in with code</button></div><p id="formError" class="error" role="status"></p></form>');
 $('seed').addEventListener('input',()=>{$('seed').removeAttribute('aria-invalid');$('seed').removeAttribute('aria-describedby');$('formError').textContent='';});
 $('startForm').onsubmit=e=>{
  e.preventDefault();const config=readShiftCode($('seed').value);
  if(!config){const seed=$('seed');seed.setAttribute('aria-invalid','true');seed.setAttribute('aria-describedby','formError');$('formError').textContent='Enter the shift code, including its prefix, if present.';seed.focus();return;}
  viral.startCode(config);
 };
}
function acceptAssignment(next,{restart=false,after=()=>{}}={}){
 const prior=slots.get(slotFor(next));
 if(!restart&&prior&&sameShift(prior.run,next)){
  if(modal.open)modal.close();after(prior.run);resume(prior);return;
 }
 const start=()=>{if(modal.open)modal.close();after(next);enter(next);};
 if(slotState(prior)!=='resume'){start();return;}
 show('Replace your saved '+modeName(prior.run.config.mode)+'?','<p>You already have an unfinished shift of this type. This replaces that ticket or result. Other shifts stay saved.</p><div class="end-actions"><button id="keepShift" class="primary">Keep my saved shift</button><button id="replaceShift">Replace and play</button></div>');
 $('keepShift').onclick=()=>{modal.close();resume(prior);};
 $('replaceShift').onclick=start;
 $('keepShift').focus();
}
$('how').onclick=()=>show('Knowledge base','<p>Pick a response, then roll the d20. The response changes your odds. A natural 1 always fails and a natural 20 always succeeds at the chosen action.</p><p>Dev takes you off the queue at three natural 1s without a natural 20 to clear them. A natural 20 clears all warnings and earns an extra call to Dev. A call improves your odds if you use it before rolling.</p><p>Points, trust, heat and roll math are filed in your performance review. This browser saves each assignment separately, including your selected response before you roll. Older shift codes keep their original rules.</p>');
function stats(){return '<div class="meters" aria-label="Shift scores"><span>Points <b>'+run.points+'</b></span><span>Trust <b>'+run.trust+'</b></span><span>Heat <b>'+run.heat+'</b></span></div>';}
function log(r,detailed=false){return r.entries.length?r.entries.map((e,i)=>'<div class="logrow"><strong>'+(i+1)+'. '+esc(e.title)+'</strong><p>'+esc(e.action)+' · '+esc(ticketDisposition(e))+' · '+(detailed?esc(rollMath(e)):'Rolled '+e.face)+'</p></div>').join(''):'<p>No tickets attempted yet.</p>';}
$('logbook').onclick=()=>{const r=run??saved?.run,waiting=office.pending.length;
 show('Shift log',(waiting?'<p>'+waiting+' case'+(waiting===1?'':'s')+' waiting in your follow-up queue.</p>':'')+
 (r?(r.config.mode==='trial'?'':'<p>'+(r.config.carry?'Fresh-desk code ':'Shift code ')+'<code>'+formattedShiftCode(r)+'</code></p>')+log(r,deskFocus(r,saved?.phase)==='after-shift'):'<p>Clock in to start your incident record.</p>'));};
function icon(name){return '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';}
function die(face='?',framed=false,interactive=false,inline=false,finish=theme){
 const mesh=settledDie(face==='?'?20:face,60,60,56);
 const polygons=mesh.map(f=>{
  const main=f.normal[2]>.99;
  const facet=main?'front':f.normal[1]>0?'top':'side';
  const vertices=f.screen.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ');
  const [x,y]=f.screen.reduce(([a,b],[c,d])=>[a+c/3,b+d/3],[0,0]);
  const texture=lightweight?'':projectedTexture(finish.texture,f.number,f.screen).map(mark=>'<line stroke="'+mark.color+'" stroke-width="'+mark.width+'" stroke-linecap="round" x1="'+mark.from[0]+'" y1="'+mark.from[1]+'" x2="'+mark.to[0]+'" y2="'+mark.to[1]+'"/>').join('');
  return '<polygon points="'+vertices+'" class="die-'+facet+'"/>'+texture+(main?'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central">'+face+'</text>':'');
 }).join('');
 const tag=interactive||inline?'span':'div';
 const tray='<'+tag+' class="dice-tray" '+(face==='?'||framed?'aria-hidden="true"':'role="img" aria-label="D20 rolled '+face+'"')+'><'+tag+' class="dice-viewport"><svg class="die3" viewBox="0 0 120 120" aria-hidden="true">'+polygons+'</svg></'+tag+'>'+(framed?'':'<'+tag+' class="die-caption">'+(face==='?'?(interactive&&!move?'Choose a response':'Roll d20'):'d20 · '+face)+'</'+tag+'>')+'</'+tag+'>';
 return interactive?'<button type="button" class="roll-die physical-tray" data-act="roll" aria-label="Roll d20" '+(!move?'disabled':'')+'>'+tray+'</button>':tray;
}
function nextShiftDie(){return '<span class="next-shift-die" aria-hidden="true">'+die('?',true,false,true)+'</span>';}
function rollStage(entry,cue){
 const erased=cue.cleared?'<span class="erase-record" aria-hidden="true"><span>HR FILE</span><span class="erase-marks">'+('× '.repeat(cue.cleared)).trim()+'</span></span>':'';
 return '<div class="throw-stage" data-kind="'+cue.kind+'" data-roll-state="filed"><div class="throw-track" aria-hidden="true"></div>'+
  die(entry.face,true)+'<div class="throw-label" aria-hidden="true">Roll record</div>'+
  erased+'<div class="ticket-stamp" aria-hidden="true">'+esc(cue.stamp)+'</div></div>';
}
function outcomeStyle(entry){
 if(entry.closed||entry.label==='CLEAN HANDOFF')return ['good','check'];
 if(entry.label.includes('SETBACK'))return ['bad','alert'];
 return ['warning','info'];
}
function warning(r){
 if(r.config?.rules!==currentRules||!r.strikes)return '';
 const spots=Array.from({length:probationLimit},(_,i)=>'<span class="'+(i<r.strikes?'filled':'')+'">'+(i<r.strikes?'!':'')+'</span>').join('');
 return '<aside class="probation-warning '+(r.ended?'critical':'')+'" aria-label="Probation warning: '+r.strikes+' of '+probationLimit+' strikes"><div><strong>'+icon('alert')+' '+(r.ended?'Probation ended':'Probation warning')+'</strong><p>'+(r.strikes+' of '+probationLimit+' strikes. '+(r.ended?'Dev has taken the remaining tickets.':'A natural 20 clears your warnings.'))+'</p></div><div class="strike-spots" aria-hidden="true">'+spots+'</div></aside>';
}
function effectText(entry){
 const remarks=[];
 if(entry.trust>0)remarks.push('Earned trust');
 if(entry.heat>0)remarks.push('Raised heat');
 return remarks.join(' · ');
}
function progress(){
 const {attempted:n,total,closed}=shiftOverview(run);
 return (testSession?'<div class="test-banner"><strong>Test shift</strong> · '+esc(qaLab?.label??'Rolls here don’t affect your saved game.')+'</div>':'')+'<div class="shift-head"><span class="shift-position"><strong>'+n+' of '+total+' attempted · '+closed+' closed</strong><span class="shift-mode">'+esc(modeName(run.config.mode))+'</span></span><span class="shift-tools"><button data-act="spectator" aria-pressed="'+document.documentElement.classList.contains('spectator')+'">Stream view</button><button data-act="desk">'+(testSession?'Exit test mode':'Back to desk')+'</button></span></div><div class="shift-progress" role="progressbar" aria-label="Tickets attempted" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+n+'" aria-valuetext="'+n+' of '+total+' attempted; '+closed+' closed">'+progressSegments(n,total).map(c=>'<span class="'+c+'"></span>').join('')+'</div>'+warning(run);
}
function trialReview(){
 const e=run.entries.at(-1),resumeFull=slotState(slots.get('full'))==='resume';
 const offer=trialOffer(e,{resume:resumeFull}),interview=isInterview(run);
 return '<article class="trial-offer"><div class="offer-copy"><span class="eyebrow">Trial shift complete</span>'+
  '<h2 tabindex="-1">'+(interview?'Interview complete.':'Trial replay complete.')+'</h2>'+
  (interview?'<p class="offer-opening">'+esc(offer.opening)+'</p><p class="offer-detail">'+esc(offer.detail)+'</p>':
   '<p class="offer-opening">Your replay is filed. Replays don’t award interview keepsakes.</p>')+
  '<div class="action-bar">'+(interview?'<button class="primary" data-act="trialFull">'+esc(offer.action)+'</button>':'')+
  '<button class="'+(interview?'offer-later':'primary')+'" data-act="desk">'+(interview?'Maybe later':'Back to desk')+'</button></div></div>'+
  (interview&&visitorBadge?visitorBadgePanel():'')+'</article>'+
  '<details class="trial-receipt face-detail"><summary>View trial receipt</summary>'+stats()+log(run,true)+
  '<div class="action-bar"><button data-act="reviewShare">Share my review</button><button data-act="challenge">Create Same Shift challenge</button>'+
  '<button data-act="compare">Compare results</button><button data-act="copyTrial">Copy trial replay link</button><span id="copyStatus" role="status"></span></div></details>';
}
const reviewTip={
 ENDED:'Dev took over the queue.',
 EXTEND:'You kept things moving. Close a few more tickets next time.',
 SHADOW:'Try the safer fix first, and call Dev on the hard ones.',
 PASS:'You kept the queue moving and left a good record.'
};
function performanceReview(){
 const v=resultFor(run),finale=lastTicketPayoff(run);
 const nextFull=slots.get('full'),resumeFull=slotState(nextFull)==='resume';
 const debrief=reviewDebrief(run,{
  caseKey:e=>linkedTicket(e.id)?.rootId??e.id,
  queued:e=>!testSession&&countsFor(run)&&office.pending.some(row=>row.id===nextLinkedTicket(e.id))
 });
 const devNote=debrief.win||debrief.next?'<section class="review-debrief" aria-labelledby="devDebriefTitle"><h3 id="devDebriefTitle">Dev’s handover</h3>'+
  [debrief.win,debrief.next].filter(Boolean).map(line=>'<p>'+esc(line)+'</p>').join('')+'</section>':'';
 const unresolved=run.entries.filter(e=>!e.closed);
 const handoffHtml=unresolved.length?'<details class="face-detail review-drawer"><summary>Tickets left open</summary><ul>'+unresolved.map(e=>'<li><strong>'+esc(e.title)+'</strong> · '+esc(ticketDisposition(e))+'</li>').join('')+'</ul></details>':'';

 const personal=!testSession&&countsFor(run);
 if(personal){
  const earned=pendingStyles(styleProgress);
  if(earned.length){styleNotice={seed:run.seed,earned};setStyleProgress(revealStyles(styleProgress));}
  if(pendingDice(diceProgress).length)setDiceProgress(revealDice(diceProgress));
 }
 const newStyles=personal&&styleNotice?.seed===run.seed?styleNotice.earned:[];
 const milestoneHtml=personal?'<details class="face-detail review-drawer"><summary>Desk milestones</summary><p>Non-IT tickets closed: '+styleProgress.closed.cartoon.length+'/'+unlockTarget+' · Callbacks closed: '+styleProgress.closed.pencil.length+'/'+unlockTarget+'</p></details>':'';
 const awards=personal?diceReviewAwards(diceProgress,run):[];
 const dieNews=awards.length?'<section class="dice-awards" aria-labelledby="diceAwardsTitle"><h3 id="diceAwardsTitle">Dice unlocked</h3>'+awards.map(({id,reason,entry})=>{
  const t=diceFinishes[id],equipped=t.id===theme.id;
  return '<div class="dice-award"><span class="dice-award-art" style="'+diePalette(t)+'">'+die(20,true,false,true,t)+'</span><div><strong>'+esc(t.name)+'</strong><p>'+esc(reason)+'</p><small>'+esc(entry.title)+'</small></div><button type="button" data-equip-review="'+id+'" aria-label="'+esc((equipped?'Equipped: ':'Equip ')+t.name)+'" aria-disabled="'+equipped+'">'+(equipped?'Equipped':'Equip')+'</button></div>';
 }).join('')+'</section>':'';
 const styleNews=newStyles.length?'<div class="result good" role="status"><div><strong>Desk style unlocked: '+esc(newStyles.map(id=>deskStyleNames[id]).join(' and '))+'</strong><p>Change your desk whenever you like in Preferences or from the Desk button on your next ticket.</p></div></div>':'';

 const hired=run.deck.length===10&&v.grade==='PASS',count=run.entries.length;
 const calls=run.entries.filter(e=>e.assist).length,handoffs=run.entries.filter(e=>e.approach==='handoff').length,naturals=run.entries.filter(e=>e.face===20).length;
 const tone=v.grade==='PASS'?'good':v.grade==='EXTEND'?'warning':'bad';
 const shareControl=run.config.queue?'<button data-act="copyReplay">'+(enabled(run)?'Copy fresh-desk replay link':'Copy exact replay link')+'</button>':'<button data-act="copy">Copy shift code</button>';
 return '<div class="shift-head review-toolbar"><span class="shift-mode">'+esc(modeName(run.config.mode))+'</span><button data-act="desk">'+(testSession?'Exit test mode':'Back to desk')+'</button></div>'+
  '<article class="card performance-review"><div class="review-label"><span class="review-stamp '+tone+'">'+esc(v.grade)+'</span><span class="eyebrow">Performance review</span></div>'+
  '<h2 tabindex="-1">'+esc(v.title)+'</h2><p class="review-summary">'+esc(hired?'Permanent badge approved.':reviewTip[v.grade]??v.sub)+'</p>'+
  '<p class="review-count"><strong>'+v.closed+' of '+count+'</strong> '+(count===1?'ticket':'tickets')+' closed</p>'+devNote+
  (testSession?'<div class="action-bar review-actions"><button class="primary" data-act="resetTest">Start a fresh test shift</button></div>':
  '<div class="action-bar review-actions"><button type="button" class="primary next-shift-roll" data-act="rollNextShift">'+
  nextShiftDie()+'<span><strong>'+(
   resumeFull?'Resume Full Shift':'Roll into the next shift')+'</strong><small>'+(
   resumeFull?'Pick up where you left off.':'Start a new 10-ticket Full Shift.')+'</small></span></button>'+
  '<button data-act="reviewShare">'+(hired?'Share my badge':'Share my review')+'</button></div>')+
  styleNews+dieNews+milestoneHtml+handoffHtml+'<details class="face-detail review-drawer"><summary>Score breakdown</summary>'+stats()+
  '<p>'+handoffs+' handoff'+(handoffs===1?'':'s')+' · '+calls+' call'+(calls===1?'':'s')+' to Dev · '+naturals+' natural 20'+(naturals===1?'':'s')+'</p>'+
  '<p><strong>'+esc(v.sub)+'</strong> · '+esc(award(run))+'</p><p>'+esc(v.note)+'</p>'+run.entries.filter(e=>e.deskPlay?.spent).map(e=>'<p><strong>Desk note:</strong> You '+(e.deskPlay.spent===visitorBadgeItem?'used the ':'gave up ')+esc(items[e.deskPlay.spent].name)+' on “'+esc(e.title)+'.” '+esc(items[e.deskPlay.spent].filed)+'</p>').join('')+
  (finale?'<p class="lead-callback"><strong>Dev’s note:</strong> '+esc(finale.review)+'</p>':'')+'</details>'+
  '<details class="face-detail review-drawer"><summary>Ticket record</summary>'+log(run,true)+'</details>'+
  (testSession?'':'<details class="face-detail review-drawer"><summary>Challenge or replay</summary><div class="action-bar"><button data-act="challenge">Create Same Shift challenge</button><button data-act="compare">Compare results</button>'+shareControl+'<span id="copyStatus" role="status"></span></div></details>')+'</article>';
}
function openKeepsakes(id){
 if(id&&!Object.hasOwn(items,id))return;
 const playing=enabled(run)&&phase==='ticket'&&!done(run);
 const item=Object.hasOwn(items,id)?items[id]:null,badge=currentVisitorBadge(),isBadge=id===visitorBadgeItem;
 const badgeReady=!!badge&&!badgeReturned(badge)&&!badge.used;
 const canArm=playing&&item&&desk.held.includes(id)&&(!isBadge||badgeReady)&&!run.entries.some(e=>e.deskPlay?.spent);
 const source=desk.origins?.[id];
 const about=item?'<div class="desk-inspect">'+deskImage(id)+'<div><p class="relic-story">'+esc(item.story)+'</p>'+(source?'<p class="relic-source">From '+esc(source.lead)+' · '+esc(source.title)+'</p>':'')+'</div><p class="relic-rules">'+esc(item.perk)+' <strong>'+(isBadge?'Use:':'Sacrifice:')+'</strong> '+esc(item.use)+'</p>'+
 (isBadge&&badge?'<p class="relic-rules">'+esc(badgeStatus(badge))+(badge.used?' Bonus already used.':playing?' Bonus ready.':' Bonus can be used on a personal Full Shift.')+'</p>':'')+
 (item.catch?'<p class="relic-catch"><strong>The catch:</strong> '+esc(item.catch)+'</p>':'')+
 (canArm?'<button type="button" data-arm-item="'+id+'">'+(armed===id?(isBadge?'Cancel Visitor Badge':'Cancel sacrifice'):(isBadge?'Use on the next roll':'Choose for the next roll'))+'</button>':'')+'</div>':'';
 const deskItems=enabled(run)?desk.held:desk.held.filter(key=>key===visitorBadgeItem);
 const held=deskItems.map(id=>'<button type="button" data-desk-item="'+id+'">'+deskImage(id)+'<span>'+esc(items[id].name)+(id===visitorBadgeItem&&badge?.used?' · used':desk.perk?.id===id?' · perk ready':'')+(armed===id?' · selected':'')+'</span></button>').join('');
 const badgeEntryHtml=!item&&badge&&!deskItems.includes(visitorBadgeItem)?
  '<button type="button" data-act="visitorBadge">'+deskImage(visitorBadgeItem)+'<span>'+badgeLabel(badge)+(badgeReturned(badge)?'':' · waiting for a slot')+'</span></button>':'';
 const earned=phase==='result'&&run.entries.at(-1)?.deskAward;
 const swap=earned&&desk.held.length===deskLimit&&!desk.held.includes(earned)?'<h3>Make room for '+esc(items[earned].name)+'</h3><p>Keep your current desk by taking the next ticket. Retiring an item here doesn’t trigger its sacrifice.</p>'+desk.held.map(id=>'<button data-retire-item="'+id+'">Retire '+esc(items[id].name)+'</button>').join(''):'';
 const log=(enabled(run)?desk.seen:[]).filter(id=>id!==visitorBadgeItem&&!desk.held.includes(id)).map(id=>'<button type="button" data-desk-item="'+id+'">'+esc(items[id].name)+'</button>').join('');
 show(item?.name??'Your desk',about+'<div class="desk-item-list">'+badgeEntryHtml+held+'</div>'+(held?'':'<p>Close tickets to earn keepsakes. Your first opportunity comes early in a new Full Shift.</p>')+swap+(log?'<details><summary>Desk log</summary><div class="desk-style-options">'+log+'</div></details>':'')+(testSession?'':styleChoices()),true);
 const badgeEntry=$('modalBody').querySelector('[data-act=visitorBadge]');
 if(badgeEntry)badgeEntry.onclick=showVisitorBadge;
 for(const b of $('modalBody').querySelectorAll('[data-desk-item]'))b.onclick=()=>openKeepsakes(b.getAttribute('data-desk-item'));
 for(const b of $('modalBody').querySelectorAll('[data-arm-item]'))b.onclick=()=>{
  const pick=b.getAttribute('data-arm-item');armed=armed===pick?null:pick;
  save();modal.close();render();box.querySelector('[data-act=keepsakes]')?.focus();
 };
 for(const b of $('modalBody').querySelectorAll('[data-retire-item]'))b.onclick=()=>{
  if(!earned||phase!=='result'||desk.held.includes(earned))return;
  desk=acceptItem(desk,earned,b.getAttribute('data-retire-item'),run.entries.at(-1)?.deskSource);writeKeepsakes();
  modal.close();render();box.querySelector('[data-act=keepsakes]')?.focus();
 };
}
function configureScreen(screen){
 // The physical monitor scrolls on large screens. The flat mobile ticket does not.
 if(desktopDesk.matches){screen.tabIndex=0;screen.setAttribute('role','region');screen.setAttribute('aria-label','Ticket screen');}
 else{screen.removeAttribute('tabindex');screen.removeAttribute('role');screen.removeAttribute('aria-label');}
}
function styleScene(){
 const article=box.querySelector('.ticket-card,.roll-result');
 if(!article)return;
 article.classList.add('crt-workstation');
 const palette=liveDieTheme();
 for(const [key,value] of Object.entries({ink:palette.foreground,base:palette.background,edge:palette.edge}))article.style.setProperty('--desk-die-'+key,value);
 const stage=article.querySelector('.stage');
 const tray=stage.querySelector('.throw-stage');
 tray?.classList.add('physical-tray');
 const screen=document.createElement('div');
 screen.className='crt-screen-content';
 configureScreen(screen);
 for(const child of [...stage.children])if(child!==tray)screen.append(child);
 stage.prepend(screen);
 stage.insertAdjacentHTML('beforeend','<div class="crt-controls" aria-hidden="true"><i class="crt-speaker"></i><i class="crt-led"></i><i class="crt-power"></i></div>');
 stage.insertAdjacentHTML('afterend','<div class="crt-stand" aria-hidden="true"></div>');
 const strikes=box.querySelector('.probation-warning');
 if(strikes){stage.classList.add('has-probation');stage.append(strikes);}
 const active=enabled(run), held=active||run.config?.mode==='full'&&run.config?.queueOwned?desk.held:desk.held.filter(id=>id===visitorBadgeItem);
 const row='<div class="desk-controls"><button type="button" data-act="keepsakes">Desk · '+held.length+' / '+deskLimit+'</button>'+
 (active&&armed&&desk.held.includes(armed)?'<span>Selected: '+esc(items[armed].name)+' · '+(moveForItem(armed)==='any'?'any approach':moveForItem(armed)==='handoff'?'handoff only':moveForItem(armed)+' fix')+'</span>':'')+'</div>';
 const props=held.map((id,i)=>'<button type="button" class="desk-prop" data-desk-item="'+id+'" aria-label="'+esc(items[id].name)+'" style="--prop-x:'+([8,87,20,75,3,94][i])+'%;--prop-y:'+([0,0,34,34,61,61][i])+'px">'+deskImage(id)+'</button>').join('');
 article.insertAdjacentHTML('beforeend',row+(props?'<div class="desk-props">'+props+'</div>':''));
}
function callStatus(){return help?'On this roll':run.help?run.help+' left':'No calls left';}
function ticketRef(text){
 return '<button type="button" class="tag ticket-ref" data-act="ticketUtilities" aria-label="'+esc(text)+' · Ticket details">'+esc(text)+'</button>';
}
function render(){
 document.documentElement.classList.toggle('on-review',!!(shown&&run&&phase!=='result'&&done(run)));
 $('shiftPageTitle').hidden=!shown||!run;
 $('editTestFace').hidden=!testSession;
 document.documentElement.classList.toggle('on-crt',!!(shown&&run&&(phase==='result'||!done(run))));
 if(!shown||!run)return;
 if(phase==='ticket'&&shouldDealGalaxy(qaLab?.dice??diceProgress,run,{testing:!!testSession&&!qaLab?.dice})){
  // Replay the unaffected prefix, then keep the inserted ticket in this run's save.
  run=restoreRun({seed:run.seed,config:{...run.config,galaxyAt:run.entries.length},moves:movesOf(run)});
  move=null;help=false;armed=null;save();
 }
 if(phase==='result'){
  const top=progress();
  const e=run.entries.at(-1),[tone,marker]=outcomeStyle(e),note=effectText(e);
  const rollLesson=isInterview(run)&&!testSession?trialRollExplanation(e):'';
  const filed=run.config?.rules===currentRules,reward=filed&&e.face===20;
  const cue=rollCue(e,{filed,ended:run.ended,priorStrikes:priorWarnings(run.entries)});
  const label=sentence(e.label.replace(/^NATURAL (?:1|20) · /,''));
  const itemNote=e.deskAward?'<p class="desk-note"><strong>Desk:</strong> '+esc(desk.held.includes(e.deskAward)?items[e.deskAward].earned:'Your desk is full. Open Desk to make room for '+items[e.deskAward].name+'.')+'</p>':'';
  const galaxyNote=e.id===galaxyTicketId&&countsFor(run)&&(!testSession||qaLab?.dice?.earned.galaxy.length)?'<p class="desk-note"><strong>Galaxy die earned'+(testSession?' · QA only':'')+'.</strong> Nora filed a souvenir from the booth.'+(testSession?' This award is not saved.':' See it in your performance review.')+'</p>':'';
  const returnedBadge=badgeReturnMatches(qaLab?.badge??visitorBadge,run,{testing:!!testSession&&!qaLab?.badge});
  const badgeNote=returnedBadge?'<aside class="desk-note badge-return" aria-labelledby="badgeReturnTitle"><h3 id="badgeReturnTitle">Visitor Badge returned</h3><p>'+returnStory+'</p></aside>':'';
  const spentNote=e.deskPlay?.spent?'<p class="desk-note"><strong>'+(e.deskPlay.spent===visitorBadgeItem?'Badge used: +2.':'Spent:')+'</strong> '+esc(items[e.deskPlay.spent].name)+'. '+esc(items[e.deskPlay.spent].spent)+(items[e.deskPlay.spent].catch?' '+esc(items[e.deskPlay.spent].catch):'')+'</p>':'';
  box.innerHTML=top+'<article class="card roll-result"><div class="stage verdict"><div class="verdict-heading">'+ticketRef('Ticket '+run.entries.length+' of '+run.deck.length+' · Result')+'<h2 tabindex="-1" aria-describedby="rollDisposition'+(returnedBadge?' badgeReturnTitle':'')+(rollLesson?' trialRollLesson':'')+'"><span class="result-heading-dice">Rolled '+e.face+'</span> · '+esc(label)+'</h2></div>'+rollStage(e,cue)+'<div class="verdict-detail"><p><strong>'+esc(e.title)+'</strong></p><p>'+esc(e.summary)+'</p>'+badgeNote+itemNote+galaxyNote+spentNote+'<p class="score-note">You chose: '+esc(e.action)+'</p>'+'<div class="result '+tone+'">'+icon(marker)+'<div><strong id="rollDisposition">'+esc(ticketDisposition(e))+'</strong>'+(rollLesson?'<p id="trialRollLesson">'+esc(rollLesson)+'</p>':note?'<p>'+esc(note)+'</p>':'')+'</div></div>'+(reward?'<div class="result good natural-reward">'+icon('check')+'<div><strong>Natural 20 · Dev owes you a call</strong><p>Your probation record is clear. '+(done(run)?'Dev will note the natural 20 in your review.':'You can use the extra call before any remaining roll.')+'</p></div></div>':'')+'<div class="action-bar"><button data-act="next" class="primary">'+(done(run)?(run.config.mode==='trial'&&!testSession?'Read trial result':'Read performance review'):'Take the next ticket')+'</button>'+(testSession?'':'<button data-act="ticketShare">Share this ticket</button>')+'</div></div></div></article>';styleScene();return;
 }
 if(done(run)){
  if(run.config?.mode==='trial'&&!testSession){box.innerHTML=trialReview();return;}
  box.innerHTML=performanceReview();return;
 }
 const top=progress();
 const t=currentTicket(run),index=run.entries.length,[,line]=beats[index];
 const debt=enabled(run)?dueDebt(desk):null;
 const edited=ticketWriting(t,run);
 const printer=run.config?.mode==='trial'&&t.id===classicTrialId;
 const callback=openingBrief(run),context=officeContext(run.config,t,index),followUp=sceneFollowUp(run),linked=linkedUpdate(run,t);
 const badgeTip=firstBadgeHint(run,visitorBadge,{held:desk.held.includes(visitorBadgeItem),armed:armed===visitorBadgeItem,testing:!!testSession});
 const badgeCoach=badgeTip?'<p class="badge-coach"><button type="button" data-act="visitorBadge">Inspect Visitor Badge</button><span>'+esc(badgeTip)+'</span></p>':'';
 const lead=printer?printerLead:run.config?.mode==='trial'?'Dev: Read the ticket, pick one response, then roll. If you need me, call before you roll.':!callback&&run.config?.intro&&index===0?run.config.intro:line;
 box.innerHTML=top+'<div class="card ticket-card"><div class="stage briefing"><div class="brief-heading">'+ticketRef('Ticket '+(index+1)+' of '+run.deck.length+' / '+(t.id===galaxyTicketId?'Career ticket 37 · ':'')+t.desk)+'<h2 tabindex="-1">'+esc(t.title)+'</h2></div><div class="brief-copy"><p class="ticket-description">'+esc(timeAwareBrief(run.config,t,ticketBrief(t,run.config)))+'</p>'+
 (debt?'<p class="desk-note"><strong>Follow-up:</strong> '+esc(debtLine(debt))+' A bold fix brings extra scrutiny.</p>':'')+
 (context?'<details class="ticket-context"><summary>'+esc(context.label)+'<span class="sr-only"> office context</span></summary><p>'+esc(context.line)+'</p></details>':'')+
 (linked?'<div class="lead-callback linked-ticket"><strong>'+esc(linked.label)+': '+esc(linked.previousTitle)+'</strong><p>'+esc(edited?.callback??linked.line)+'</p><details><summary>Your earlier choice</summary><p>'+esc(linked.previousAction)+'</p></details></div>':'')+
 (followUp?'<p class="lead-callback"><strong>'+esc(followUp.label)+':</strong> '+esc(followUp.line)+'</p>':'')+(callback?'<p class="lead-callback"><strong>Dev:</strong> '+esc(callback)+'</p>':'')+badgeCoach+'</div><div class="ticket-actions"><h3 id="responseTitle" class="choice-title">What do you do?</h3><div class="shift-choices" role="group" aria-labelledby="responseTitle">'+ticketOptions(t,run.config).map(a=>{
 return '<button class="shift-choice" data-move="'+a.id+'" aria-pressed="'+(move===a.id)+'">'+
  '<strong>'+esc(a.action)+'</strong><small class="selected-response" aria-hidden="true">Selected</small><small>'+esc(a.hint)+'</small></button>';
 }).join('')+'</div></div></div><div class="dev-notes"><details class="lead-note" open><summary>Note from Dev</summary><p>'+esc(lead)+'</p></details><button type="button" class="call-note" data-act="help" aria-pressed="'+help+'" '+(run.help<1?'disabled':'')+'><strong>Call Dev</strong><span class="call-state">'+callStatus()+'</span></button></div>'+die('?',false,true)+'</div>';styleScene();
}
box.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.equipReview){
  const id=b.dataset.equipReview;
  if(b.getAttribute('aria-disabled')==='false'&&shown&&run&&phase!=='result'&&done(run)&&diceReviewAwards(diceProgress,run).some(award=>award.id===id)&&equipDie(id)){
   render();box.querySelector('[data-equip-review="'+id+'"]')?.focus();
  }
  return;
 }
 if(b.dataset.deskItem)return openKeepsakes(b.dataset.deskItem);
 if(b.dataset.move){move=b.dataset.move;save();
  box.querySelectorAll('[data-move]').forEach(choice=>choice.setAttribute('aria-pressed',String(choice===b)));
  const die=box.querySelector('[data-act=roll]');die.disabled=false;die.querySelector('.die-caption').textContent='Roll d20';return;}
 switch(b.dataset.act){
 case 'desk':return home();
 case 'resetTest':if(testSession)return resetTest();return;
 case 'ticketUtilities':return requestQA();
 case 'spectator':if(!testSession)return viral.spectator();return;
 case 'ticketShare':return viral.sharePanel(run,'ticket');
 case 'reviewShare':return viral.sharePanel(run,'review');
 case 'challenge':return viral.sharePanel(run,'invite');
 case 'compare':return viral.compare(run);
 case 'help':if(!run.help)return;help=!help;save();b.setAttribute('aria-pressed',String(help));b.querySelector('.call-state').textContent=callStatus();return;
 case 'keepsakes':return openKeepsakes();
 case 'visitorBadge':return showVisitorBadge();
 case 'next':phase='ticket';move=null;help=false;armed=null;save();render();focusHeading();return;
 case 'rollNextShift':if(!testSession&&phase!=='result'&&done(run))return openLane('full',{newFull:true});return;
 case 'trialFull':return openLane('full',{newFull:true});
 case 'copyTrial':
 case 'copyReplay':{
   const link=viral.replayLink(run),status=$('copyStatus'),anchor=document.createElement('a');
   anchor.href=link;anchor.textContent='Open replay link';
   let message='Copy the link from its menu. ';
   try{await navigator.clipboard.writeText(link);message='Replay link copied. ';}catch{}
   status.replaceChildren(message,anchor);return;
 }
 case 'copy':{
   const seed=formattedShiftCode(run);try{await navigator.clipboard.writeText(seed);if($('copyStatus'))$('copyStatus').textContent='Copied '+seed;}
   catch{if($('copyStatus'))$('copyStatus').textContent='Shift code: '+seed;}return;
 }
 case 'roll':if(move&&phase==='ticket'&&!done(run))playRoll();return;
 }
});
function playRoll(){
 if(testSession)testCheckpoint={run,move,help,armed,desk,lastDeskAward,qaLab};
 // Commit and paint the result before handing anything to a visual renderer.
 const override=testSession?forcedFace:null,priorStrikes=run.strikes??0;
 const t=currentTicket(run),earned=offerFor(t,run.entries.length,run,desk),deskPlay=effects(desk,run,move,armed===visitorBadgeItem&&(!currentVisitorBadge()||currentVisitorBadge().used||badgeReturned(currentVisitorBadge()))?null:armed);
 run=override===null?resolve(run,move,help,deskPlay):resolveTestRoll(run,move,help,override,deskPlay);
 if(!testSession)visitorBadge=recordBadgeRoll(visitorBadge,run);
 else if(qaLab?.badge)qaLab={...qaLab,badge:recordBadgeRoll(qaLab.badge,run)};
 else if(qaLab?.dice)qaLab={...qaLab,dice:recordDiceProgress(qaLab.dice,run)};
 const filedEntry=run.entries.at(-1);
 lastDeskAward=earned&&filedEntry.closed?earned:'';
 if(lastDeskAward){filedEntry.deskAward=lastDeskAward;filedEntry.deskSource={title:t.title,lead:t.lead};}
 if(enabled(run)){
  // A due badge frees its slot before this ticket’s award is filed.
  syncBadgeInventory();desk=settleDesk(desk,filedEntry.deskPlay,lastDeskAward,filedEntry.deskSource);writeKeepsakes();
 }
 armed=null;
 if(override!==null){setForce(null);$('testStatus').textContent='Used '+override+'. The next roll is normal.';}
 office=rememberCallbacks(office,run,{testing:!!testSession});
 const entry=run.entries.at(-1);
 const reduced=skipMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 phase='result';save();
 if(!testSession){setStyleProgress(recordStyleProgress(styleProgress,run));setDiceProgress(recordDiceProgress(diceProgress,run));}
 render();
 // Focusing the written outcome is the primary announcement. Don't repeat it
 // through a live region unless focus could not move to the result.
 if(!focusHeading())$('announcement').textContent='Rolled '+entry.face+'. '+ticketDisposition(entry)+'.';
 const stage=box.querySelector('.throw-stage'),slot=stage?.querySelector('.dice-viewport');
 if(reduced||!slot)return;
 const cue=rollCue(entry,{filed:run.config?.rules===currentRules,ended:run.ended,priorStrikes});
 const land=()=>{
  if(!stage.isConnected||stage.dataset.rollState!=='rolling')return;
  stage.dataset.rollState='landed';
 };
 stage.dataset.rollState='rolling';
 try{
  if(!portableRoll(slot,entry.face,liveDieTheme(),{duration:cue.duration,kind:cue.kind,simple:lightweight,onLand:land}))land();
 }catch{land();}
 // The written result and Next never depend on the renderer or this timer.
 window.setTimeout(land,cue.duration+140);

}

viral=initVirality({show,start:acceptAssignment,getTrial:()=>slots.get('trial'),hasVisitorBadge:()=>visitorBadge,findSaved:next=>{const entry=slots.get(slotFor(next));return sameShift(entry?.run,next)?entry:null;},getRun:()=>testSession?null:run??saved?.run,getPhase:()=>saved?.phase,isTesting:()=>!!testSession,getTheme:()=>theme});
