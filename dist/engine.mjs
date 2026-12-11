import {galaxyTicketId,galaxyTicket,galaxyOutcome} from './galaxy-ticket.mjs';
import {normalizePlay,deskModifiers,visitorBadgeItem,enabled} from './keepsakes.mjs?v=active-badge-1';
import {linkedTicket,linkedChoices} from './ticket-chains.mjs?v=chat-exit-2';
import {wildTicket,wildcardOutcome} from './wild-tickets.mjs?v=chat-exit-2';
import {probationState,comicFailure,currentRules} from './probation.mjs?v=chat-exit-2';
import {printerOutcome} from './printer-trial.mjs?v=office-story-1';
import {classicTrialId,trialCard,alternateTrialOutcome} from './trial-bank.mjs?v=trial-tickets-1';
import {bank} from './shift-bank.mjs';
import {extraTickets,payoff} from './viral-content.mjs';
export {bank};
export const shiftSize=10;
export const beats=[
 ["CLOCK IN","I’m Dev, your shift lead. Read the incoming ticket, pick a response, then roll to see what happens. I’ll be right here."],
 ["FIND YOUR FEET","That first ticket is in the books. Don’t confuse a good roll with a good process."],
 ["THE FIRST WAVE","The queue is warming up. Fixing the issue is useful. Leaving the next person a clue is better."],
 ["THE SIDE QUEST","Someone has called their ticket ‘just a quick thing.’ They always do."],
 ["THE LUNCH RUSH","Five people have one small question. All of them are standing behind you."],
 ["MIDSHIFT CHECK","Halfway through. The review counts good handoffs, not just closed tickets."],
 ["AFTER LUNCH","If you call your lead for help, it has to be before you roll. Save help for a check that matters."],
 ["THE AFTERNOON SPIKE","Nobody remembers a calm afternoon. Try to give them one anyway."],
 ["THE HOMESTRETCH","Two tickets to go. Fast solves can get credit, but the heat shows up in your review."],
 ["FINAL CALL","Last ticket. Whatever happens, leave the next shift something they can work with."]
];
export const approaches=[
 {id:'careful',name:'Work the process',hint:'Lower risk. Builds trust.',bonus:3},
 {id:'bold',name:'Try the quick fix',hint:'Harder check. Better payoff, more heat.',bonus:0},
 {id:'handoff',name:'Make a clean handoff',hint:'Won’t fully close it. Earns trust and keeps heat down.',bonus:5}
];
function hash(text) {
 let h=2166136261;
 for(const c of text)h=Math.imul(h^c.codePointAt(0),16777619);
 return h>>>0;
}
function rng(seed) {
 let a=hash(seed);
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
export function makeSeed(){
 const bytes=new Uint8Array(6);globalThis.crypto.getRandomValues(bytes);
 return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
}
export const validSeed=s=>typeof s==='string'&&/^[0-9A-F]{12}$/i.test(s);
export function route(seed) {
 if(!validSeed(seed))throw Error('Invalid shift code');
 const rand=rng('route:'+seed.toUpperCase()), deck=bank.map(t=>t.id);
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 return deck.slice(0,shiftSize);
}
export const seededFace=(seed,slot)=>1+Math.floor(rng('d20:'+seed.toUpperCase()+':'+slot)()*20);
export const allTickets=Object.freeze([...bank,...extraTickets]);
const byId=new Map(allTickets.map(t=>[t.id,t]));
const lookup=id=>id===galaxyTicketId?galaxyTicket:byId.get(id)??trialCard(id)??wildTicket(id)??linkedTicket(id);
export const currentTicket=run=>run.ended?undefined:lookup(run.deck[run.entries.length]);
export function createShift(seed=makeSeed()) {
 if(!validSeed(seed))throw Error('Invalid shift code');
 const code=seed.toUpperCase();return {seed:code,deck:route(code),entries:[],help:2,points:0,trust:0,heat:0};
}
export function createVariant(seed,deck){
 const r=createShift(seed);
 if(!Array.isArray(deck)||deck.length<1||deck.length>shiftSize||new Set(deck).size!==deck.length||deck.some(id=>!lookup(id)))throw Error('Invalid ticket deck');
 return {...r,deck:[...deck],help:Math.min(2,deck.length)};
}
export const testFaces=Object.freeze([1,4,10,16,20]);
export function resolve(run,id,assist=false,deskPlay=null){
 return resolveFace(run,id,assist,seededFace(run.seed,run.entries.length),deskPlay);
}
export function resolveTestRoll(run,id,assist,face,deskPlay=null){
 if(!testFaces.includes(face))throw Error('Invalid test face');
 return resolveFace(run,id,assist,face,deskPlay);
}
function resolveFace(run,id,assist,face,deskPlay){
 deskPlay=enabled(run)?normalizePlay(deskPlay):null;
 if(deskPlay?.spent===visitorBadgeItem&&(face===1||face===20))deskPlay=normalizePlay({debt:deskPlay.debt});
 const move=approaches.find(a=>a.id===id),t=currentTicket(run);
 if(!move||!t||assist&&run.help<1)throw Error('Check unavailable');
 const {bonus:itemBonus,relief,audit,trustBonus}=deskModifiers(deskPlay,face,id);
 const bonus=move.bonus+(assist?3:0)+itemBonus, total=face+bonus;
 const hit=face===20||face!==1&&total>=t.difficulty;
 const near=!hit&&face!==1&&total>=t.difficulty-3;
 let label,summary,points,heat,trust;
 if(id==='handoff'){
  if(hit){label='CLEAN HANDOFF';summary=t.lead+' accepts the handoff with a named owner and next step.';points=2;heat=0;trust=3;}
  else {label=near?'PARTIAL HANDOFF':'FOLLOW-UP NEEDED';summary=near?'You found an owner, but they still need one more detail.':'The owner is unavailable. Your notes keep this from disappearing.';points=near?1:0;heat=near?0:1;trust=near?2:1;}
 }else if(hit){
  label=face===20?'NATURAL 20 · CLOSED':'TICKET CLOSED';
  summary=id==='careful'?'You test the change, confirm recovery, and leave a short note.':'The quick fix holds. It gets the team moving before they lose more time.';
  points=id==='bold'?4:3;heat=id==='bold'?1:0;trust=id==='careful'?2:1;
 }else if(near){
  label='WORKAROUND ONLY';summary=id==='careful'?'The symptoms ease. You mark what still needs a proper fix.':'You buy the team time. The underlying issue still needs attention.';
  points=1;heat=id==='bold'?2:1;trust=id==='careful'?1:0;
 }else{
  label=face===1?'NATURAL 1 · SETBACK':'SETBACK';
  summary=id==='careful'?'The test tells you what does not work. You roll back and record it.':'It looked good in the moment. Now the same ticket is back in your queue.';
  points=0;heat=id==='bold'?4:2;trust=0;
 }
 if(face===20)points++;
 if(!hit)heat=Math.max(0,heat-relief);
 heat+=audit;
 if(hit)trust+=trustBonus;
 const action=linkedChoices(t,id)?.action??(id==='careful'?t.safe:id==='bold'?t.bold:'Hand off to '+t.lead);
 let entry={id:t.id,title:t.title,action,approach:id,face,bonus,total,target:t.difficulty,label,summary,points,heat,trust,assist,...(deskPlay?{deskPlay}:{}),closed:hit&&id!=='handoff'};
 if(t.id===galaxyTicketId)entry=galaxyOutcome(entry);
 else if(wildTicket(t.id))entry=wildcardOutcome(t,entry);
 else if(run.config?.mode==='trial'&&t.id===classicTrialId)entry=printerOutcome(entry);
 else if(run.config?.mode==='trial'&&trialCard(t.id))entry=alternateTrialOutcome(entry,t);
 else if(run.config?.rules===currentRules&&!hit&&!near){
  const scripted=face===1?payoff(t,face,entry):entry.summary;
  entry.summary=scripted===entry.summary?comicFailure(t,entry):scripted;
 }else entry.summary=payoff(t,face,entry);
 const p=probationState(run,face);
 return {...run,...(run.config?.rules===currentRules?{strikes:p.strikes,ended:p.ended}:{}),help:run.help-Number(assist)+p.extraHelp,points:run.points+points,heat:run.heat+heat,trust:run.trust+trust,entries:[...run.entries,entry]};
}
export function review(r){
 if(r.entries.length!==shiftSize)throw Error('Shift incomplete');
 const closed=r.entries.filter(e=>e.closed).length;
 if(r.points>=26&&r.trust>=13&&r.heat<=12)return {title:'Probation passed',sub:'Permanent badge approved',note:'You moved the queue and left people a good record. Keep that balance on the next shift.',closed,grade:'PASS'};
 if(r.points>=16||r.trust>=16)return {title:'Probation extended',sub:'Scheduled for one more shift',note:r.heat>12?'You got things moving, but the quick fixes left enough follow-up to worry your lead.':'You kept things under control. Your lead wants to see more tickets fully resolved before signing off.',closed,grade:'EXTEND'};
 return {title:'Back to shadowing',sub:'Your badge still says trainee',note:'The queue got ahead of you. On the next shift, try the process first and spend help before your hardest checks.',closed,grade:'SHADOW'};
}
export function restore(data){
 if(!data||!validSeed(data.seed)||!Array.isArray(data.moves)||data.moves.length>shiftSize)throw Error('Invalid save');
 return data.moves.reduce((r,m)=>resolve(r,m.id,m.assist===true),createShift(data.seed));
}
