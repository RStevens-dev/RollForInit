import {bank} from './shift-bank.mjs';
import {linkedTicket,nextLinkedTicket} from './ticket-chains.mjs?v=chat-exit-2';
import {wildcardPlan} from './wild-tickets.mjs?v=chat-exit-2';

// P5 queue rules are versioned by the shift code. These numbers are probabilities,
// not dice modifiers. A countdown is measured in played tickets, not wall-clock time.
export const callbackWait=2,callbackLimit=8,missLimit=7;
const moves=['careful','bold','handoff'],results=['open','partial','handoff','closed'];
const roots=bank.map(t=>t.id);
const rootOf=id=>linkedTicket(id)?.rootId??id;
export const emptyCallbackQueue=()=>({misses:0,pending:[]});
export const callbackChance=misses=>Math.min(0.68,0.08+0.10*misses);

export function readCallbackQueue(value){
 if(!value||!Number.isInteger(value.misses)||value.misses<0||value.misses>missLimit||
    !Array.isArray(value.pending)||value.pending.length>callbackLimit)throw Error('Invalid callback queue');
 const seen=new Set();
 const pending=value.pending.map(row=>{
  const chapter=linkedTicket(row?.id);
  if(!chapter||seen.has(chapter.rootId)||!Number.isInteger(row.wait)||row.wait<0||row.wait>callbackWait||
     !moves.includes(row.move)||!results.includes(row.result))throw Error('Invalid queued callback');
  seen.add(chapter.rootId);
  return {id:row.id,wait:row.wait,move:row.move,result:row.result};
 });
 return {misses:pending.length?value.misses:0,pending};
}
export function encodeCallbackQueue(q){
 const {misses,pending}=readCallbackQueue(q);
 return [misses,pending.map(r=>[r.id,r.wait,moves.indexOf(r.move),results.indexOf(r.result)])];
}
export function decodeCallbackQueue(wire){
 if(!Array.isArray(wire)||wire.length!==2||!Array.isArray(wire[1])||wire[1].length>callbackLimit)throw Error('Invalid callback snapshot');
 return readCallbackQueue({misses:wire[0],pending:wire[1].map(row=>{
  if(!Array.isArray(row)||row.length!==4||!Number.isInteger(row[2])||!Number.isInteger(row[3]))throw Error('Invalid callback row');
  return {id:row[0],wait:row[1],move:moves[row[2]],result:results[row[3]]};
 })});
}

const resultOf=e=>e.closed?'closed':e.label==='CLEAN HANDOFF'?'handoff':
 e.label==='WORKAROUND ONLY'||e.label==='PARTIAL HANDOFF'?'partial':'open';

function advance(state,entry,protectedSlot){
 const hit=state.pending.some(p=>p.id===entry.id);
 const tried=!protectedSlot&&state.pending.some(p=>p.wait===0);
 const pending=state.pending.filter(p=>p.id!==entry.id).map(p=>({...p,wait:Math.max(0,p.wait-1)}));
 const next=nextLinkedTicket(entry.id);
 if(next&&pending.length<callbackLimit&&!pending.some(p=>rootOf(p.id)===rootOf(next)))
  pending.push({id:next,wait:callbackWait,move:entry.approach??'careful',result:resultOf(entry)});
 return {misses:hit||!pending.length?0:tried?Math.min(missLimit,state.misses+1):state.misses,pending};
}
const protectedAt=(plan,index)=>!!plan&&(index===plan.at||index===plan.followAt);
function unit(seed,salt){
 let a=2166136261;
 for(const c of seed.toUpperCase()+':p5:'+salt)a=Math.imul(a^c.charCodeAt(0),16777619);
 a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;
 return (a>>>0)/4294967296;
}
export function dealCallbackQueue(seed,baseDeck,carry=emptyCallbackQueue(),specialSlot=-1,wildEdition){
 let state=readCallbackQueue(carry);
 const plan=wildcardPlan(seed,wildEdition),fixed=new Set(baseDeck),usedRoots=new Set(state.pending.map(p=>rootOf(p.id)));
 return baseDeck.map((base,index)=>{
  const protect=index===specialSlot||protectedAt(plan,index),eligible=protect?[]:state.pending.filter(p=>p.wait===0);
  let id=base;
  if(eligible.length&&unit(seed,'chance:'+index)<callbackChance(state.misses))
   id=eligible[Math.floor(unit(seed,'pick:'+index)*Math.min(eligible.length,3))].id;
  else if(!base.startsWith('wild-')&&(usedRoots.has(base))){
   const candidates=roots.filter(r=>!fixed.has(r)&&!usedRoots.has(r));
   id=candidates[Math.floor(unit(seed,'fresh:'+index)*candidates.length)];
  }
  usedRoots.add(rootOf(id));
  // Only IDs, waits and misses affect future draws. Actual decisions are filed when played.
  state=advance(state,{id},protect);
  return id;
 });
}
export function callbackQueueAfter(run){
 let state=readCallbackQueue(run.config.carry??emptyCallbackQueue());
 const plan=wildcardPlan(run.seed,run.config.wildEdition);
 for(const [index,entry] of run.entries.entries())state=advance(state,entry,index===run.config.galaxyAt||protectedAt(plan,index));
 return state;
}
export function rememberCallbacks(office,run,{testing=false}={}){
 return !testing&&run.config?.queue&&run.config.queueOwned?callbackQueueAfter(run):office;
}
