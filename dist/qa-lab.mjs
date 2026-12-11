// Loaded only after the local desk-code prompt is accepted.
import {tickets} from './content-library/data.mjs?v=dice-gallery-1';
import {approaches,createVariant,resolveTestRoll} from './engine.mjs?v=chat-exit-2';
import {currentRules} from './probation.mjs?v=chat-exit-2';
import {playable} from './viral-runs.mjs?v=chat-exit-2';
import {galaxyAt,readDiceProgress} from './dice-unlocks.mjs?v=dice-gallery-1';
import {badgeTicketLimit} from './visitor-badge.mjs?v=chat-exit-2';
import {acceptItem,cleanDesk,deskLimit,deskModifiers,items,moveForItem,visitorBadgeItem} from './keepsakes.mjs?v=active-badge-1';

const seed='00000000DE37';
const queue=()=>playable({seed,rules:currentRules,wild:true,queue:true,queueOwned:true,keepsakes:true});
const progressKeys=n=>Array.from({length:n},(_,i)=>(i+1).toString(16).padStart(12,'0')+':1');
export const presets=Object.freeze({
 badge:'Visitor Badge hand-in · ticket 15',
 galaxy:'Galaxy die unlock · ticket 37',
 probation:'Probation · two warnings',
 fullDesk:'Desk capacity · all six slots used'
});
export const emptyLab=()=>({label:'Current shift copy',badge:null,dice:null});
export function scenario(id){
 if(!Object.hasOwn(presets,id))return null;
 let run=queue(),desk=cleanDesk(),lab={...emptyLab(),label:presets[id]};
 if(id==='badge')lab.badge={tickets:progressKeys(badgeTicketLimit-1)};
 if(id==='galaxy')lab.dice=readDiceProgress({attempts:progressKeys(galaxyAt-1)});
 if(id==='probation'){
  run=resolveTestRoll(resolveTestRoll(run,'careful',false,1),'careful',false,1);
 }
 if(id==='fullDesk'){
  const held=Object.keys(items).slice(0,deskLimit);
  desk=cleanDesk({held,seen:held});
 }
 return {run,desk,lab};
}
const byId=new Map(tickets.map(row=>[row.id,row]));
export const ticketCatalog=()=>tickets;
export const itemCatalog=()=>Object.entries(items).filter(([id])=>id!==visitorBadgeItem);

const earlierOutcomes=Object.freeze({
 closed:['careful',20],handoff:['handoff',20],open:['bold',1]
});
export function ticketRun(id,{prior='closed',chain=true}={}){
 const pick=byId.get(id);
 if(!pick)return null;
 const before=[];
 for(let row=byId.get(pick.previous);row;row=byId.get(row.previous))before.unshift(row);
 const after=[];
 if(chain)for(let row=byId.get(pick.next);row;row=byId.get(row.next))after.push(row);
 const ids=[...before,pick,...after].map(row=>row.card.id);
 let run={...createVariant(seed,ids),config:{seed,mode:pick.mode,rules:currentRules,...(pick.mode==='full'?{keepsakes:true}:{})}};
 for(const [i] of before.entries()){
  const [move,face]=i===before.length-1&&Object.hasOwn(earlierOutcomes,prior)?earlierOutcomes[prior]:earlierOutcomes.closed;
  run=resolveTestRoll(run,move,false,face);
 }
 return {run,desk:cleanDesk(),lab:{...emptyLab(),label:'Ticket preview · '+pick.title}};
}
export function stageItem(desk,id,{retire,action}){
 if(!Object.hasOwn(items,id))return null;
 const item=items[id];
 if(action==='catch'){
  if(!item.catch)return null;
  const debts=desk.debts.filter(d=>d.id!==id).slice(0,5);
  return {...desk,debts:[{id,wait:0},...debts]};
 }
 if(action!=='perk'&&action!=='sacrifice')return null;
 if(desk.held.includes(id))return {...desk,perk:{id,left:3}};
 if(desk.held.length>=deskLimit&&!desk.held.includes(retire))return null;
 return acceptItem(desk,id,retire);
}
export const itemInfo=id=>Object.hasOwn(items,id)?{...items[id],move:moveForItem(id)}:null;
export function rollBreakdown(entry,desk){
 if(!entry)return 'Roll a ticket to see the breakdown.';
 const move=approaches.find(a=>a.id===entry.approach);
 const mods=deskModifiers(entry.deskPlay,entry.face,entry.approach);
 const parts=['d20 '+entry.face,'response '+(move?.bonus??0),'Dev '+(entry.assist?3:0),'item '+mods.bonus];
 const used=entry.deskPlay?.spent??entry.deskPlay?.perk;
 const natural=entry.face===1?' (natural 1 always misses)':entry.face===20?' (natural 20 always succeeds)':'';
 return [
  parts.join(' + ')+' = '+entry.total+' vs target '+entry.target+natural,
  'Result: '+entry.label,
  'Item: '+(used?items[used].name+(entry.deskPlay.spent?' (sacrificed)':' (perk)'):'none'),
  'Item effects: bonus +'+mods.bonus+', heat relief '+mods.relief+', trust +'+mods.trustBonus+', audit heat +'+mods.audit,
  'Final changes: points '+entry.points+', trust '+entry.trust+', heat '+entry.heat,
  'Pending catches: '+(desk.debts.map(d=>items[d.id].name+' ('+(d.wait===0?'due next roll':d.wait+' ticket'+(d.wait===1?'':'s')+' before due')+')').join('; ')||'none')
 ].join('\n');
}
