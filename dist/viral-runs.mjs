import {galaxyTicketId} from './galaxy-ticket.mjs';
import {items} from './keepsakes.mjs?v=active-badge-1';
import {dealCallbackQueue,emptyCallbackQueue,readCallbackQueue} from './callback-queue.mjs?v=chat-exit-2';
import {withTicketChain} from './ticket-chains.mjs?v=chat-exit-2';
import {validSetting} from './office-clock.mjs?v=office-story-1';
import {withWildcard} from './wild-tickets.mjs?v=chat-exit-2';
import {isTrialIntro} from './trial-callbacks.mjs?v=office-story-1';
import {currentRules} from './probation.mjs?v=chat-exit-2';
import {allTickets,createShift,createVariant,resolve,review,route,validSeed,makeSeed} from './engine.mjs?v=chat-exit-2';
import {classicTrialId,trialIds} from './trial-bank.mjs?v=trial-tickets-1';
import {packs,award} from './viral-content.mjs';
export const movesOf=r=>r.entries.map(e=>({id:e.approach,assist:e.assist,...(e.deskPlay?{deskPlay:e.deskPlay}:{}),...(e.deskAward?{deskAward:e.deskAward,deskSource:e.deskSource}:{})}));
export const done=r=>r.ended===true||r.entries.length===r.deck.length;
export function playable(config={}){
 const {seed=makeSeed(),mode='full',pack,tickets,title,intro,rules,setting,wild,wildEdition,chains,queue,carry,queueOwned,trialIntro,keepsakes,galaxyAt,trialReplay}=config;
 if(rules!==undefined&&rules!==currentRules)throw Error('Unknown shift rules');
 if(setting!==undefined&&!validSetting(setting))throw Error('Unknown office setting');
 if(wild!==undefined&&(wild!==true||mode!=='full'||rules!==currentRules))throw Error('Unknown shift variant');
 if(chains!==undefined&&(chains!==true||wild!==true))throw Error('Unknown chain edition');
 if(queue!==undefined&&(queue!==true||wild!==true||chains!==undefined))throw Error('Unknown callback edition');
 if(wildEdition!==undefined&&(!queue||wildEdition!==2))throw Error('Unknown non-IT ticket edition');
 if(galaxyAt!==undefined&&(!queue||!Number.isInteger(galaxyAt)||galaxyAt<0||galaxyAt>=10))throw Error('Unknown special ticket slot');
 if(!queue&&(carry!==undefined||queueOwned!==undefined))throw Error('Unexpected callback state');
 const opening=queue?readCallbackQueue(carry??emptyCallbackQueue()):undefined;
 if(!validSeed(seed))throw Error('Invalid shift code');
 if(!['full','trial','daily','friday','custom','pack'].includes(mode))throw Error('Unknown shift');
 const known=new Set(allTickets.map(t=>t.id));let deck;
 if(mode==='trial'){
  // Old saves and fragments omitted the ticket list and must still open the printer.
  if(tickets!==undefined&&(!Array.isArray(tickets)||tickets.length!==1||!trialIds.includes(tickets[0])))throw Error('Unknown trial ticket');
  deck=tickets??[classicTrialId];
 }
 else if(mode==='friday')deck=route(seed).slice(0,3);
 else if(mode==='custom'){
  if(!tickets||tickets.length!==3||tickets.some(t=>!known.has(t)))throw Error('This custom shift has an unknown ticket');
  deck=tickets;
 }else if(mode==='pack'){
  const row=packs.find(p=>p.id===pack);if(!row)throw Error('Unknown ticket pack');
  deck=row.ids;
 }
 if(wild)deck=withWildcard(seed,route(seed),wildEdition);
 if(chains)deck=withTicketChain(seed,deck);
 if(galaxyAt!==undefined)deck[galaxyAt]=galaxyTicketId;
 if(queue)deck=dealCallbackQueue(seed,deck,opening,galaxyAt,wildEdition);
 const localIntro=mode==='full'?(isTrialIntro(trialIntro)?trialIntro:isTrialIntro(intro)?intro:undefined):undefined;
 const run=deck?createVariant(seed,deck):createShift(seed);
 return {...run,config:{mode,seed:run.seed,...(rules===currentRules?{rules}:{}),...(pack?{pack}:{}),...(mode==='custom'||mode==='trial'&&tickets!==undefined?{tickets:[...deck]}:{}),...(mode==='trial'&&trialReplay===true?{trialReplay:true}:{}),...(title?{title}:{}),...(intro&&!(mode==='full'&&isTrialIntro(intro))?{intro}:{}),...(localIntro?{trialIntro:localIntro}:{}),...(setting!==undefined?{setting}:{}),...(wild?{wild:true}:{}),...(wildEdition===2?{wildEdition}:{}),...(chains?{chains:true}:{}),...(queue?{queue:true}:{}),...(opening?.pending.length?{carry:opening}:{}),...(galaxyAt!==undefined?{galaxyAt}:{}),...(queueOwned===true?{queueOwned:true}:{}) ,...(keepsakes===true&&queueOwned===true&&mode==='full'?{keepsakes:true}:{})}};
}
export function restoreRun(data){
 if(!data||!validSeed(data.seed)||!Array.isArray(data.moves)||data.config&&data.config.seed!==data.seed)throw Error('Invalid shift save');
 const r=playable(data.config??{seed:data.seed});if(data.moves.length>r.deck.length)throw Error('Invalid shift length');
 return data.moves.reduce((run,m)=>{
  const next=resolve(run,m.id,m.assist===true,m.deskPlay);
  if(next.config.keepsakes&&next.entries.at(-1).closed&&typeof m.deskAward==='string'&&Object.hasOwn(items,m.deskAward)){
   next.entries.at(-1).deskAward=m.deskAward;
   if(typeof m.deskSource?.title==='string'&&typeof m.deskSource?.lead==='string')next.entries.at(-1).deskSource={title:m.deskSource.title.slice(0,100),lead:m.deskSource.lead.slice(0,60)};
  }
  return next;
 },r);
}
export function resultFor(run){
 if(run.ended)return {closed:run.entries.filter(e=>e.closed).length,grade:'ENDED',title:'Shift ended early',sub:'Badge returned to reception',note:'Dev takes the queue. HR has already sent you a calendar invite titled “Quick chat.”'};

 if(run.deck.length===10)return review(run);
 const closed=run.entries.filter(e=>e.closed).length, grade=closed>=Math.ceil(run.deck.length/2)?'PASS':run.trust>=run.deck.length*2?'EXTEND':'SHADOW';
 return {closed,grade,title:grade==='PASS'?'Ticket desk survived':grade==='EXTEND'?'A respectable handoff':'Escalated to Monday',
  sub:award(run),note:'Dev filed your short-shift report. The records department asks that you never use the phrase “probably fine” again.'};
}
export const modeName=mode=>({trial:'Trial Shift',daily:'Daily Shift',friday:'Friday at 4:57',custom:'Custom Shift',pack:'Incident Pack',full:'Full Shift'})[mode]??'Shift';
