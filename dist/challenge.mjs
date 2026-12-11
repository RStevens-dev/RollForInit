import {encodeCallbackQueue,decodeCallbackQueue,readCallbackQueue} from './callback-queue.mjs?v=chat-exit-2';
import {validSetting} from './office-clock.mjs?v=office-story-1';
import {isTrialIntro} from './trial-callbacks.mjs?v=office-story-1';
import {currentRules} from './probation.mjs?v=chat-exit-2';
// The bounded payload is a self-contained invitation or unverified local receipt.
const MODES=['full','trial','daily','friday','custom','pack'];
const MOVE=['careful','bold','handoff'];
const SEED=/^[0-9A-Fa-f]{12}$/;
const ID=/^[a-z0-9](?:[a-z0-9-]{0,29})$/;
const MAX_FRAGMENT=3600;
const MAX_ENTRIES=6;
const text=(s,n)=>{
 if(typeof s!=='string'||s.length>n||/[\x00-\x1f\x7f]/.test(s))throw Error('Invalid challenge text');
 return s.trim();
};
function invalid(){throw Error('Invalid challenge');}
function cleanMoves(m,rules){
 if(!Array.isArray(m)||m.length>10)invalid();
 let assist=0;
 return m.map(x=>{
  if(!MOVE.includes(x?.id)||x.assist!==undefined&&typeof x.assist!=='boolean')invalid();
  if(x.assist===true&&++assist>(rules===currentRules?10:2))invalid();
  return {id:x.id,assist:x.assist===true};
 });
}
function clean(c){
 if(!c||typeof c.seed!=='string'||!SEED.test(c.seed)||!MODES.includes(c.mode))invalid();
 if(c.rules!==undefined&&c.rules!==currentRules)invalid();
 const r={seed:c.seed.toUpperCase(),mode:c.mode,...(c.rules?{rules:c.rules}:{})};
 if(c.tickets!==undefined){
  if(!Array.isArray(c.tickets)||!c.tickets.length||c.tickets.length>10||new Set(c.tickets).size!==c.tickets.length||c.tickets.some(x=>typeof x!=='string'||!ID.test(x)))invalid();
  r.tickets=[...c.tickets];
 }
 if(c.pack!==undefined){
  if(c.mode!=='pack'||typeof c.pack!=='string'||!ID.test(c.pack))invalid();
  r.pack=c.pack;
 }
 if(c.mode==='pack'&&!r.pack||c.mode==='custom'&&!r.tickets)invalid();
 for(const [key,max] of [['title',72],['intro',200],['name',28]])if(c[key]!==undefined){
  const v=text(c[key],max);if(v&&!(key==='intro'&&r.mode==='full'&&isTrialIntro(v)))r[key]=v;
 }
 if(c.setting!==undefined){if(!validSetting(c.setting))invalid();r.setting=c.setting;}
 if(c.wild!==undefined){if(c.wild!==true||c.mode!=='full'||c.rules!==currentRules)invalid();r.wild=true;}
 if(c.chains!==undefined){if(c.chains!==true||r.wild!==true)invalid();r.chains=true;}
 if(c.queue!==undefined){if(c.queue!==true||r.wild!==true||r.chains)invalid();r.queue=true;}
 if(c.wildEdition!==undefined){if(!r.queue||c.wildEdition!==2)invalid();r.wildEdition=2;}
 if(c.carry!==undefined){if(!r.queue)invalid();const carry=readCallbackQueue(c.carry);if(carry.pending.length)r.carry=carry;}
 if(c.galaxyAt!==undefined){if(!r.queue||!Number.isInteger(c.galaxyAt)||c.galaxyAt<0||c.galaxyAt>=10)invalid();r.galaxyAt=c.galaxyAt;}
 if(c.review!==undefined){
  const b=c.review;
  if(!Array.isArray(b)||b.length!==4||!['PASS','EXTEND','SHADOW','ENDED'].includes(b[0])||
   !b.slice(1).every(n=>Number.isInteger(n)&&n>=0&&n<=10)||b[1]>b[2]||b[2]>b[3]||!b[2]||
   (b[0]!=='ENDED'&&b[2]!==b[3])||!Array.isArray(c.moves)||c.moves.length!==b[2])invalid();
  r.review=[...b];
 }
 if(c.scene!==undefined){
  if(!Number.isInteger(c.scene)||c.scene<0||c.scene>=10)invalid();
  r.scene=c.scene;
 }
 if(c.vote!==undefined){
  if(!MOVE.includes(c.vote)||r.scene===undefined)invalid();
  r.vote=c.vote;
  if(c.ballot!==undefined){if(typeof c.ballot!=='string'||!SEED.test(c.ballot))invalid();r.ballot=c.ballot.toUpperCase();}
 }
 if(c.moves!==undefined)r.moves=cleanMoves(c.moves,c.rules);
 if(c.rivals!==undefined){
  if(!Array.isArray(c.rivals)||c.rivals.length>MAX_ENTRIES)invalid();
  r.rivals=c.rivals.map(x=>({name:text(x?.name,28)||'Player',moves:cleanMoves(x?.moves,c.rules)}));
 }
 return r;
}
const packMoves=m=>m.map(x=>String(MOVE.indexOf(x.id)+(x.assist?3:0))).join('');
function unpackMoves(s){
 if(typeof s!=='string'||!/^[0-5]{0,10}$/.test(s))invalid();
 return [...s].map(d=>({id:MOVE[Number(d)%3],assist:Number(d)>=3}));
}
export function encodeChallenge(config){
 const c=clean(config);
 const wire=[c.rules??1,c.seed,MODES.indexOf(c.mode),c.tickets,c.title,c.intro,c.moves&&packMoves(c.moves),c.scene,
  c.vote===undefined?undefined:MOVE.indexOf(c.vote),c.rivals?.map(r=>[r.name,packMoves(r.moves)]),c.pack,c.name,c.ballot,c.setting,c.wild,c.chains,c.queue,c.carry&&encodeCallbackQueue(c.carry),c.galaxyAt,c.wildEdition,c.review];
 while(wire.at(-1)===undefined)wire.pop();
 const bytes=new TextEncoder().encode(JSON.stringify(wire));
 const fragment='#c='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 if(fragment.length>MAX_FRAGMENT)invalid();
 return fragment;
}
export function decodeChallenge(fragment){
 if(typeof fragment!=='string'||fragment.length>MAX_FRAGMENT||!/^#c=[A-Za-z0-9_-]+$/.test(fragment))return null;
 try{
  const encoded=fragment.slice(3).replaceAll('-','+').replaceAll('_','/');
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const wire=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!Array.isArray(wire)||wire.length<3||wire.length>21||![1,currentRules].includes(wire[0]))invalid();
  const [version,seed,mode,tickets,title,intro,moves,scene,vote,rivals,pack,name,ballot,setting,wild,chains,queue,carry,galaxyAt,wildEdition,review]=wire;
  if(!Number.isInteger(mode)||vote!=null&&(!Number.isInteger(vote)||!MOVE[vote]))invalid();
  if(rivals!=null&&(!Array.isArray(rivals)||rivals.length>MAX_ENTRIES))invalid();
  return clean({seed,...(version===currentRules?{rules:version}:{}),mode:MODES[mode],tickets:tickets??undefined,title:title??undefined,intro:intro??undefined,
   moves:moves==null?undefined:unpackMoves(moves),scene:scene??undefined,vote:vote==null?undefined:MOVE[vote],
   rivals:rivals?.map(r=>{
    if(!Array.isArray(r)||r.length!==2)invalid();
    return {name:r[0],moves:unpackMoves(r[1])};
   }),pack:pack??undefined,name:name??undefined,ballot:ballot??undefined,setting:setting??undefined,wild:wild??undefined,chains:chains??undefined,queue:queue??undefined,carry:carry==null?undefined:decodeCallbackQueue(carry),galaxyAt:galaxyAt??undefined,wildEdition:wildEdition??undefined,review:review??undefined});
 }catch{return null;}
}
// FNV-1a across UTF-8 bytes with a second, domain-separated pass for 48 bits.
function hash(bytes,start){
 let n=start;
 for(const octet of bytes)n=Math.imul(n^octet,0x01000193);
 return n>>>0;
}
export function seedFrom(value){
 const bytes=new TextEncoder().encode(String(value));
 return (hash(bytes,0x811c9dc5).toString(16).padStart(8,'0')+
  (hash(bytes,0x9e3779b9)&0xffff).toString(16).padStart(4,'0')).toUpperCase();
}
const utcDay=d=>new Date(d).toISOString().slice(0,10);
export function dailySeed(date=new Date()){return seedFrom('rfi-daily-v1:'+utcDay(date));}
export function fridaySeed(date=new Date()){
 const friday=new Date(date);
 friday.setUTCDate(friday.getUTCDate()-((friday.getUTCDay()+2)%7));
 return seedFrom('rfi-friday-v1:'+utcDay(friday));
}
export function compareRuns(ours,theirs){
 if(!Array.isArray(ours?.entries)||!Array.isArray(theirs?.entries))invalid();
 const other=new Map(theirs.entries.map(e=>[e.id,e]));
 const difference=ours.entries.map((e,index)=>({ours:e,theirs:other.get(e.id),scene:index}))
  .filter(pair=>pair.theirs&&pair.ours.approach!==pair.theirs.approach)
  .sort((a,b)=>Math.abs(b.ours.points-b.theirs.points)-Math.abs(a.ours.points-a.theirs.points)||a.scene-b.scene)[0]??null;
 return {points:ours.points-theirs.points,trust:ours.trust-theirs.trust,heat:ours.heat-theirs.heat,
  fixes:ours.entries.filter(e=>e.closed).length-theirs.entries.filter(e=>e.closed).length,difference};
}
export function rankRuns(entries,metric='points'){
 const rating=(r)=>{
  switch(metric){
   case 'fixes':case 'closed':return r.entries.filter(e=>e.closed).length;
   case 'handoffs':return r.entries.filter(e=>e.approach==='handoff'&&e.label==='CLEAN HANDOFF').length;
   case 'trust':return r.trust;
   case 'heat':return -r.heat;
   case 'points':return r.points;
   default:invalid();
  }
 };
 return entries.map(entry=>({ ...entry,value:metric==='heat'?entry.run.heat:rating(entry.run)}))
  .sort((a,b)=>rating(b.run)-rating(a.run));
}
