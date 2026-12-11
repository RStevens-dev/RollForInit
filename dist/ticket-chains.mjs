import {bank} from './shift-bank.mjs';
import {wildcardPlan} from './wild-tickets.mjs?v=office-story-1';
import {catalog} from './chains/catalog-v1.mjs?v=p4-1';

const originals=new Map(bank.map(t=>[t.id,t]));
const chains=new Map(catalog.chains.map(c=>[c.rootId,c.chapters]));
const chapterById=new Map(catalog.chains.flatMap(({rootId,chapters})=>chapters.map((chapter,index)=>{
 const root=originals.get(rootId);
 return [chapter.id,Object.freeze({...chapter,rootId,part:index+2,parts:chapters.length+1,desk:root.desk,lead:root.lead,icon:root.icon,difficulty:Math.min(15,root.difficulty+(index>=2?1:0))})];
})));
const successors=new Map([...chapterById.values()].map(c=>[c.previousId,c.id]));
export const linkedTicket=id=>chapterById.get(id);
export const nextLinkedTicket=id=>successors.get(id);
export const linkedChoices=(ticket,move)=>linkedTicket(ticket.id)&&({
 careful:{action:ticket.safe,hint:'Verify the new problem. Builds trust.'},
 bold:{action:ticket.bold,hint:'Try a quicker route. More heat if it misses.'},
 handoff:{action:'Brief '+ticket.lead+' on what changed',hint:'Keep the history and give the follow-up an owner.'},
})[move];

function pick(seed,label,count){
 let a=2166136261;
 for(const c of seed.toUpperCase()+':p4:'+label)a=Math.imul(a^c.charCodeAt(0),16777619);
 a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;
 return (a>>>0)%count;
}
export function withTicketChain(seed,deck){
 const wild=wildcardPlan(seed);
 const protectedSlots=new Set(wild&&deck[wild.at]===wild.id?[wild.at,wild.followAt]:[]);
 const roomAfter=index=>deck.map((_,i)=>i).filter(i=>i>index&&!protectedSlots.has(i));
 const candidates=deck.slice(0,4).flatMap((id,index)=>{
  const chapters=chains.get(id),room=roomAfter(index);
  return chapters&&!protectedSlots.has(index)&&room.length>=chapters.length?[{index,chapters,room}]:[];
 });
 if(!candidates.length)throw Error('No room for a ticket chain');
 const {index,chapters,room}=candidates[pick(seed,'root',candidates.length)];
 const result=[...deck];
 // Pick spaced places out of the remaining eligible slots; never push narration
 // past the final slot or overlap the existing non-IT callback.
 let cursor=0,last=index;
 chapters.forEach((chapter,i)=>{
  const lastPossible=room.length-(chapters.length-i);
  let options=room.slice(cursor,lastPossible+1).filter(slot=>slot-last<=3);
  if(!options.length)options=[room[cursor]];
  const ideal=options.filter(slot=>slot-last>=2);
  // Space chapters when there is room, but leave room for the long arcs.
  if(ideal.length&&pick(seed,'space-'+i,4)!==0)options=ideal;
  const slot=options[pick(seed,'chapter-'+i,options.length)];
  result[slot]=chapter.id;
  last=slot;cursor=room.indexOf(slot)+1;
 });
 return result;
}

export function linkedUpdate(run,ticket){
 if(!linkedTicket(ticket.id))return null;
 let previous=run.entries.find(e=>e.id===ticket.previousId);
 const carried=!previous&&run.config?.carry?.pending.find(p=>p.id===ticket.id);
 if(carried){
  const old=linkedTicket(ticket.previousId)??originals.get(ticket.previousId);
  const action=linkedChoices(old,carried.move)?.action??{
   careful:old.safe,bold:old.bold,handoff:'Hand off to '+old.lead
  }[carried.move];
  previous={title:old.title,action,approach:carried.move,closed:carried.result==='closed',
   label:carried.result==='handoff'?'CLEAN HANDOFF':carried.result==='partial'?'WORKAROUND ONLY':'SETBACK'};
 }
 if(!previous)return null;
 const line=previous.label==='CLEAN HANDOFF'?'Your handoff reached its owner. Their next update is on your desk.':
  previous.label==='WORKAROUND ONLY'||previous.label==='PARTIAL HANDOFF'?'That bought time, but the next report shows what was left.':
  previous.closed?(previous.approach==='bold'?'Your quick fix got them moving. Now the next problem needs a decision.':'Your fix is still on record. A related problem just came in.'):
  'The earlier issue was still open when this report arrived.';
 return {label:carried?'From a previous shift':ticket.part===ticket.parts?'Final follow-up':'Linked ticket',line,previousTitle:previous.title,previousAction:previous.action};
}
