import {emptyCallbackQueue,readCallbackQueue} from './callback-queue.mjs?v=chat-exit-2';
import {deskFocus} from './desk-status.mjs';
import {movesOf,restoreRun} from './viral-runs.mjs?v=chat-exit-2';

export const libraryKey='roll-for-init.desk.v1';
export const oldShiftKey='roll-for-init.shift.v2';
export function slotFor(run){
 const {mode,rules}=run.config;
 if(mode==='trial'&&run.config.trialReplay===true)return 'trial-replay';
 if(mode==='daily'||mode==='friday')return mode+':'+run.seed+':'+(rules??1);
 return mode;
}
export function sameShift(a,b){
 return !!a&&!!b&&a.config.mode===b.config.mode&&a.config.trialReplay===b.config.trialReplay&&a.seed===b.seed&&a.config.rules===b.config.rules&&a.config.wild===b.config.wild&&a.config.wildEdition===b.config.wildEdition&&a.config.chains===b.config.chains&&a.config.queue===b.config.queue&&a.config.keepsakes===b.config.keepsakes&&
  JSON.stringify(a.config.carry??null)===JSON.stringify(b.config.carry??null)&&
  (a.config.setting===undefined||b.config.setting===undefined||a.config.setting===b.config.setting)&&
  a.deck.length===b.deck.length&&a.deck.every((id,i)=>b.deck[i]===id);
}
export function slotState(saved){
 return !saved?'new':deskFocus(saved.run,saved.phase)==='resume'?'resume':'review';
}
export function packSave({run,phase,move=null,help=false,armed=null}){
 return {seed:run.seed,config:run.config,moves:movesOf(run),phase,move,help,armed};
}
export function unpackSave(data){
 const run=restoreRun(data);
 const phase=data.phase==='result'&&run.entries.length?'result':'ticket';
 return {run,phase,move:phase==='ticket'&&['careful','bold','handoff'].includes(data.move)?data.move:null,
  ...(phase==='ticket'&&typeof data.armed==='string'?{armed:data.armed}:{}),help:phase==='ticket'&&run.help>0&&data.help===true};
}
export function readDesk(storage){
 const slots=new Map();
 let data;
 try{data=JSON.parse(storage.getItem(libraryKey));}catch{}
 for(const row of Array.isArray(data?.shifts)?data.shifts:[]){
  try{const save=unpackSave(row); slots.set(slotFor(save.run),save);}catch{}
 }
 if(!slots.size){
  try{const prior=JSON.parse(storage.getItem(oldShiftKey));if(prior){const save=unpackSave(prior);slots.set(slotFor(save.run),save);}}catch{}
 }
 let office;try{office=readCallbackQueue(data?.office);}catch{office=emptyCallbackQueue();}
 return {slots,office,active:slots.has(data?.active)?data.active:[...slots.keys()].at(-1)};
}
export function writeDesk(storage,slots,active,office=emptyCallbackQueue()){
 // Keep all unfinished assignments and twelve recently visited completed ones.
 const complete=[...slots].filter(([key,save])=>key!==active&&key!=='trial'&&slotState(save)==='review');
 for(const [key] of complete.slice(0,Math.max(0,complete.length-12)))slots.delete(key);
 storage.setItem(libraryKey,JSON.stringify({active,office,shifts:[...slots.values()].map(packSave)}));
}
