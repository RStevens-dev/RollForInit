// Versioned, local-game-only bug reports. Deliberately no account, full save,
// URL, freeform notes, or history from other shifts.
import {createVariant,currentTicket,resolve,resolveTestRoll,seededFace,testFaces} from './engine.mjs?v=chat-exit-2';
import {readCallbackQueue} from './callback-queue.mjs?v=chat-exit-2';
import {cleanDesk,deskStyles,items,normalizePlay} from './keepsakes.mjs?v=active-badge-1';
import {currentRules} from './probation.mjs?v=chat-exit-2';
import {validSetting} from './office-clock.mjs?v=office-story-1';
import {isTrialIntro} from './trial-callbacks.mjs?v=office-story-1';
import {readDiceProgress} from './dice-unlocks.mjs?v=dice-gallery-1';
import {badgeReturnMatches,badgeTicketLimit} from './visitor-badge.mjs?v=chat-exit-2';

const prefix='RFI-REPRO-1.';
export const reproLimit=8000;
const modes=['full','daily','friday','trial','custom','pack'];
const faces=['night','amber','helpdesk','red','blueprint','galaxy'];
const moves=['careful','bold','handoff'];
const flags=['queue','queueOwned','keepsakes','wild','chains','trialReplay'];
const invalid=()=>{throw new Error('That repro code is invalid or uses an unsupported version.');};
const packed=value=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unpacked=value=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0))));
const gameConfig=(cfg,seed)=>{
 if(!modes.includes(cfg?.mode)||cfg.rules!==undefined&&cfg.rules!==currentRules)invalid();
 return {seed,mode:cfg.mode,...(cfg.rules===currentRules?{rules:currentRules}:{}),
  ...Object.fromEntries(flags.filter(k=>cfg[k]===true).map(k=>[k,true])),
  ...(cfg.queue===true&&cfg.wildEdition===2?{wildEdition:2}:{}),
  ...(validSetting(cfg.setting)?{setting:cfg.setting}:{}),
  ...(Number.isInteger(cfg.galaxyAt)&&cfg.galaxyAt>=0&&cfg.galaxyAt<10?{galaxyAt:cfg.galaxyAt}:{}),
  ...(cfg.carry?{carry:readCallbackQueue(cfg.carry)}:{}),
  ...(isTrialIntro(cfg.trialIntro)?{trialIntro:cfg.trialIntro}:{})};
};
const item=id=>typeof id==='string'&&Object.hasOwn(items,id);
const deskSnapshot=raw=>{
 const d=cleanDesk(raw??{});
 return {held:d.held,seen:d.seen,perk:d.perk?{id:d.perk.id,left:d.perk.left}:null,
  debts:d.debts.map(({id,wait})=>({id,wait}))};
};
const look=v=>({style:deskStyles.includes(v?.style)?v.style:'professional',die:faces.includes(v?.die)?v.die:'night',
 simple:v?.simple===true,skipMotion:v?.skipMotion===true});
const validCount=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const keys=n=>Array.from({length:n},(_,i)=>(i+1).toString(16).padStart(12,'0')+':1');

export function makeTicketRepro({run,phase,move,help,armed,desk,appearance,badge,diceProgress,forcedFace}){
 const gameItems=deskSnapshot(desk);
 const record={
  seed:run.seed,deck:run.deck,config:gameConfig(run.config,run.seed),
  entries:run.entries.map(e=>[e.approach,e.assist===true,e.face,normalizePlay(e.deskPlay),item(e.deskAward)?e.deskAward:null]),
  phase:phase==='result'?'result':'ticket',
  move:moves.includes(move)?move:null,help:help===true,armed:item(armed)?armed:null,items:gameItems,
  fixed:testFaces.includes(forcedFace)?forcedFace:null,appearance:look(appearance),
  badge:badge?badge.tickets.length:null,badgeUsed:badge?.used===true,badgeHere:phase==='result'&&badgeReturnMatches(badge,run),
  galaxyAttempts:diceProgress?.attempts.length??null,galaxyEarned:!!diceProgress?.earned.galaxy.length
 };
 const code=prefix+packed(record);
 if(code.length>reproLimit)invalid();
 return code;
}

export function readTicketRepro(raw){
 if(typeof raw!=='string')invalid();
 const code=raw.trim();
 if(code.length>reproLimit||!code.startsWith(prefix))invalid();
 const payload=code.slice(prefix.length);
 if(!/^[A-Za-z0-9_-]+$/.test(payload))invalid();
 let x;try{x=unpacked(payload);}catch{invalid();}
 if(!x||!Array.isArray(x.deck)||!Array.isArray(x.entries)||x.entries.length>x.deck.length||
  (x.phase!=='result'&&x.phase!=='ticket')||x.phase==='result'&&!x.entries.length)invalid();
 const cfg=gameConfig(x.config,x.seed);
 let run=createVariant(x.seed,x.deck);
 run={...run,config:cfg};
 for(const [i,e] of x.entries.entries()){
  if(!Array.isArray(e)||e.length!==5||!moves.includes(e[0])||typeof e[1]!=='boolean'||!Number.isInteger(e[2])||e[2]<1||e[2]>20||
   run.ended||e[1]&&run.help<1)invalid();
  const [action,assist,face,play,award]=e,t=currentTicket(run);
  const seeded=seededFace(run.seed,i)===face;
  if(!seeded&&!testFaces.includes(face))invalid();
  run=seeded?resolve(run,action,assist,normalizePlay(play)):resolveTestRoll(run,action,assist,face,normalizePlay(play));
  if(item(award)&&run.entries.at(-1).closed){
   run.entries.at(-1).deskAward=award;
   run.entries.at(-1).deskSource={title:t.title,lead:t.lead};
  }
 }
 const desk=cleanDesk(deskSnapshot(x.items));
 const badgeCount=validCount(x.badge,badgeTicketLimit)?x.badge:null;
 const badge=badgeCount===null?null:{tickets:keys(badgeCount),...(x.badgeUsed===true?{used:true}:{})};
 if(badge&&x.badgeHere===true&&badgeCount===badgeTicketLimit&&x.phase==='result')badge.tickets[badgeCount-1]=run.seed+':'+run.entries.length;
 const attempts=validCount(x.galaxyAttempts,37)?x.galaxyAttempts:null;
 const dice=attempts===null?null:readDiceProgress({attempts:keys(attempts),earned:x.galaxyEarned===true?{galaxy:['00000000DE37:1']}:{}});
 return {run,desk,phase:x.phase,move:moves.includes(x.move)?x.move:null,help:x.help===true&&run.help>0,armed:desk.held.includes(x.armed)?x.armed:null,
  forcedFace:testFaces.includes(x.fixed)?x.fixed:null,appearance:look(x.appearance),lab:{label:'Imported ticket repro',badge,dice}};
}
