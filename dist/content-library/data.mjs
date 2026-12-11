import {allTickets,bank,createVariant,resolve,seededFace} from '../engine.mjs?v=chat-exit-2';
import {catalog} from '../chains/catalog-v1.mjs?v=p4-1';
import {linkedTicket,nextLinkedTicket} from '../ticket-chains.mjs?v=chat-exit-2';
import {trialIds,trialCards,classicTrialId} from '../trial-bank.mjs?v=trial-tickets-1';
import {wildTickets} from '../wild-tickets.mjs?v=chat-exit-2';
import {galaxyTicket} from '../galaxy-ticket.mjs';
import {items,deskStyles,deskStyleNames,deskLimit} from '../keepsakes.mjs?v=active-badge-1';
import {badgeTicketLimit,returnStory} from '../visitor-badge.mjs?v=chat-exit-2';
import {diceGoals} from '../dice-unlocks.mjs?v=dice-gallery-1';
import {unlockTarget} from '../desk-unlocks.mjs?v=chat-exit-2';
import {currentRules} from '../probation.mjs?v=chat-exit-2';
import {ticketBrief,ticketOptions} from '../ticket-options.mjs?v=chat-exit-2';

export {deskStyles,deskStyleNames};
export const ticketGroups=['Core tickets','Case follow-ups','Interview','Non-IT','Milestone','Legacy'];
const coreIds=new Set(bank.map(t=>t.id));
const core=bank.map(t=>make(t,'Core tickets','full'));
const followups=catalog.chains.flatMap(row=>row.chapters.map(ch=>make(linkedTicket(ch.id),'Case follow-ups','full')));
const trials=[allTickets.find(t=>t.id===classicTrialId),...trialCards].map(t=>make(t,'Interview','trial'));
const wild=wildTickets.map(t=>make(t,'Non-IT','full'));
const legacy=allTickets.filter(t=>!coreIds.has(t.id)).map(t=>make(t,'Legacy','full'));
export const tickets=Object.freeze([...core,...followups,...trials,...wild,make(galaxyTicket,'Milestone','full'),...legacy]);

function make(card,group,mode){
 const id=mode==='trial'?'interview-'+card.id:card.id;
 return {id,title:card.title,group,mode,card,brief:ticketBrief(card,{mode}),options:ticketOptions(card,{mode}),
  previous:card.previousId??null,next:mode==='full'?nextLinkedTicket(card.id)??null:null};
}
export const objects=Object.freeze([...Object.entries(items).filter(([id])=>id!=='visitor-badge').map(([id,item])=>({id,title:item.name,...item})),{
 id:'visitor-badge',group:'Interview',title:'Visitor Badge',
 story:'Jules stamps it after your interview. It opens exactly zero doors.',
 earned:'Finish your first interview on any outcome. Shared replays never award it.',
 perk:'Occupies one of six desk slots. No passive perk.',
 use:'Use once for +2 on an ordinary Full Shift roll. Natural 1s and 20s don’t consume it. Reception takes it back after '+badgeTicketLimit+' attempted personal Full Shift tickets.',
 spent:returnStory,
 filed:'A very official return receipt stays on your desk.'
}]);
const dieNames={amber:'Amber',helpdesk:'Teal Speckle',red:'Red Alert',blueprint:'Blueprint',galaxy:'Galaxy'};
export const settings=Object.freeze([
 {id:'desk-style',group:'Desk art',title:'Desk styles',rows:[
  ['Professional','Default desk art.'],['Cartoon','Close '+unlockTarget+' non-IT tickets in your own Full Shifts.'],['Pencil Drawn','Close '+unlockTarget+' linked follow-up tickets in your own Full Shifts.']]},
 {id:'dice-finishes',group:'Dice',title:'Dice finishes',rows:[['Office Resin','Default finish.'],...Object.entries(diceGoals).map(([id,r])=>[dieNames[id],r.hint+'.'])]},
 {id:'play-options',group:'Controls',title:'Play and display options',rows:[
  ['Call Dev','Before rolling, use one call for a +3 bonus.'],['Stream view','Larger game presentation for recording.'],
  ['Skip roll animation','Shows the written result immediately. The system reduced-motion setting also skips animation.'],
  ['Use simpler dice graphics','Turns off the textured graphics without changing results.'],
  ['QA tools','Ticket utilities includes an unlisted, unsaved test mode. It can force the next face to 1, 4, 10, 16 or 20.']]},
 {id:'desk-rules',group:'Controls',title:'Desk inventory rules',rows:[
  ['Desk capacity','Keep up to '+deskLimit+' objects, including the Visitor Badge.'],
  ['Earn perk','The next eligible action can use an earned perk within three tickets.'],
  ['Sacrifice','Use at most one eligible sacrifice per shift. The listed trade-off applies, if any.'],
  ['Retire','Make room for a new object without activating its sacrifice.']]}
]);
export const records={tickets,objects,options:settings};
export const groupNames={tickets:ticketGroups,objects:[...new Set(objects.map(r=>r.group))].sort(),options:[...new Set(settings.map(r=>r.group))]};

const faces=new Map();
for(let i=0;faces.size<20&&i<10000;i++){
 const seed=i.toString(16).padStart(12,'0').toUpperCase(),face=seededFace(seed,0);
 if(!faces.has(face))faces.set(face,seed);
}
if(faces.size!==20||trials.length!==trialIds.length)throw Error('Content library source is incomplete');
export function outcomes(record,id,assist=false){
 const grouped=new Map();
 for(let face=1;face<=20;face++){
  const base=createVariant(faces.get(face),[record.card.id]);
  const result=resolve({...base,config:{mode:record.mode,rules:currentRules}},id,assist).entries[0];
  const k=JSON.stringify([result.label,result.summary,result.closed]);
  let group=grouped.get(k);
  if(!group){group={label:result.label,summary:result.summary,faces:[]};grouped.set(k,group);}
  group.faces.push(face);
 }
 return [...grouped.values()];
}
export function findRecords(collection,filter,search){
 const words=search.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
 return (records[collection]??[]).filter(r=>{
  if(filter&&r.group!==filter)return false;
  const hay=[r.id,r.card?.id,r.title,r.group,r.card?.desk,r.card?.lead,r.brief,r.story,r.earned,r.perk,r.use,r.catch,r.callback,
   ...(r.options??[]).flatMap(o=>[o.action,o.hint]),...(r.rows??[]).flat()].filter(Boolean).join(' ').toLocaleLowerCase();
  return words.every(word=>hay.includes(word));
 });
}
