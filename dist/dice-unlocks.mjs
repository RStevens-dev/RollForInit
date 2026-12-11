import {countsFor} from './desk-unlocks.mjs?v=chat-exit-2';
import {galaxyTicketId} from './galaxy-ticket.mjs';
export const diceProgressKey='roll-for-init.dice-unlocks.v1';
export const diceChoiceKey='roll-for-init.dice-choice.v1';
export const galaxyAt=37;
export const diceGoals=Object.freeze({
 amber:{target:1,hint:'Roll a natural 20',texture:'resin'},
 helpdesk:{target:5,hint:'Make five clean handoffs',texture:'speckle'},
 red:{target:1,hint:'Close a ticket while on probation',texture:'brushed'},
 blueprint:{target:20,hint:'Close twenty tickets',texture:'grid'},
 galaxy:{target:1,hint:'Play personal ticket 37, regardless of the outcome',texture:'galaxy'}
});
const kinds=Object.keys(diceGoals);
const keys=(rows,n)=>[...new Set(Array.isArray(rows)?rows.filter(v=>typeof v==='string'&&/^[0-9A-F]{12}:\d$/i.test(v)):[])].slice(0,n);
export function readDiceProgress(raw){
 const earned=Object.fromEntries(kinds.map(id=>[id,keys(raw?.earned?.[id],diceGoals[id].target)]));
 return {attempts:keys(raw?.attempts,galaxyAt),earned,revealed:kinds.filter(id=>earned[id].length===diceGoals[id].target&&raw?.revealed?.includes?.(id))};
}
export function recordDiceProgress(progress,run,{testing=false}={}){
 if(testing||!countsFor(run)||!Array.isArray(run.entries))return progress;
 const next=readDiceProgress(progress);
 let strikes=0;
 const push=(rows,key,target)=>{if(rows.length<target&&!rows.includes(key))rows.push(key);};
 for(const [index,e] of run.entries.entries()){
  const key=run.seed+':'+index;
  push(next.attempts,key,galaxyAt);
  if(e.face===20)push(next.earned.amber,key,1);
  if(e.label==='CLEAN HANDOFF')push(next.earned.helpdesk,key,5);
  if(e.closed&&strikes>0)push(next.earned.red,key,1);
  if(e.closed)push(next.earned.blueprint,key,20);
  if(e.id===galaxyTicketId)push(next.earned.galaxy,key,1);
  if(e.face===1)strikes++;else if(e.face===20)strikes=0;
 }
 return JSON.stringify(progress)===JSON.stringify(next)?progress:next;
}
export const pendingDice=progress=>kinds.filter(id=>progress.earned[id].length===diceGoals[id].target&&!progress.revealed.includes(id));
export const availableDice=progress=>['night',...progress.revealed,...(progress.earned.galaxy.length&&!progress.revealed.includes('galaxy')?['galaxy']:[])];
export const revealDice=progress=>({...progress,revealed:[...progress.revealed,...pendingDice(progress)]});
export function shouldDealGalaxy(progress,run,{testing=false}={}){
 return !testing&&countsFor(run)&&progress.attempts.length===galaxyAt-1&&!progress.earned.galaxy.length&&run.config.galaxyAt===undefined&&run.entries.length<run.deck.length&&!run.ended;
}

const awardReasons=Object.freeze({
 amber:'Rolled a natural 20.',
 helpdesk:'Made your fifth clean handoff.',
 red:'Closed a ticket while on probation.',
 blueprint:'Closed your twentieth ticket.',
 galaxy:'Worked the planetarium case on your 37th ticket.'
});
export function diceGalleryStatus(progress,id,equipped){
 if(!id||!(id==='night'||Object.hasOwn(diceGoals,id)))return {text:'',canEquip:false};
 if(id===equipped)return {text:'Equipped.',canEquip:false};
 if(availableDice(progress).includes(id))return {text:'Unlocked.',canEquip:true};
 const count=progress.earned[id].length,{target,hint}=diceGoals[id];
 if(count===target)return {text:'Earned. Read your performance review to equip it.',canEquip:false};
 if(id==='galaxy')return {text:'Locked. Found on a mystery ticket.',canEquip:false};
 const progressLine=target>1?' '+count+' of '+target+(id==='helpdesk'?' clean handoffs.':' tickets closed.'):'';
 return {text:'Locked. '+hint+'.'+progressLine,canEquip:false};
}
// The final qualifying ticket is already stored in the progression keys, so a
// re-opened or reloaded review can show the same award without another save.
export function diceReviewAwards(progress,run){
 if(!countsFor(run)||!Array.isArray(run.entries))return [];
 return kinds.flatMap(id=>{
  if(progress.earned[id].length!==diceGoals[id].target||!progress.revealed.includes(id))return [];
  const at=run.entries.findIndex((_,i)=>progress.earned[id].at(-1)===run.seed+':'+i);
  return at<0?[]:[{id,reason:awardReasons[id],entry:run.entries[at]}];
 });
}
