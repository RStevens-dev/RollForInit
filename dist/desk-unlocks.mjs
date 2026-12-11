import {wildTicket} from './wild-tickets.mjs?v=chat-exit-2';
import {linkedTicket} from './ticket-chains.mjs?v=chat-exit-2';

export const styleProgressKey='roll-for-init.desk-unlocks.v1';
export const styleChoiceKey='roll-for-init.desk-style-choice.v1';
export const unlockTarget=10;
export const rewards=Object.freeze(['cartoon','pencil']);
export const countsFor=run=>run?.config?.mode==='full'&&run.config.queueOwned===true;

export function readStyleProgress(raw){
 const out={closed:{cartoon:[],pencil:[]},revealed:[]};
 for(const id of rewards){
  const input=raw?.closed?.[id];
  if(Array.isArray(input))out.closed[id]=[...new Set(input.filter(v=>typeof v==='string'&&/^[0-9A-F]{12}:\d:[a-z0-9-]{1,64}$/i.test(v)))].slice(0,unlockTarget);
  if(out.closed[id].length===unlockTarget&&Array.isArray(raw?.revealed)&&raw.revealed.includes(id))out.revealed.push(id);
 }
 return out;
}
export function recordStyleProgress(progress,run,{testing=false}={}){
 if(testing||!countsFor(run)||!Array.isArray(run.entries))return progress;
 const next=readStyleProgress(progress);
 for(const [index,entry] of run.entries.entries()){
  if(!entry.closed)continue;
  // Only playable non-IT tickets and authored follow-up tickets count. A joke
  // about an earlier ticket can decorate another case without being a callback ticket.
  const style=wildTicket(entry.id)?'cartoon':linkedTicket(entry.id)?'pencil':null;
  if(!style)continue;
  const key=run.seed+':'+index+':'+entry.id, rows=next.closed[style];
  if(rows.length<unlockTarget&&!rows.includes(key))rows.push(key);
 }
 return JSON.stringify(progress)===JSON.stringify(next)?progress:next;
}
export const pendingStyles=progress=>rewards.filter(id=>progress.closed[id].length>=unlockTarget&&!progress.revealed.includes(id));
export function revealStyles(progress){
 const pending=pendingStyles(progress);
 return pending.length?{...progress,revealed:[...progress.revealed,...pending]}:progress;
}
export const availableStyles=progress=>['professional',...rewards.filter(id=>progress.revealed.includes(id))];
