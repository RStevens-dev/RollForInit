import {extraItems} from './keepsake-catalog.mjs';
export const deskStyles=['professional','cartoon','pencil'];
export const deskStyleNames={professional:'Professional',cartoon:'Cartoon',pencil:'Pencil Drawn'};
export const deskLimit=6;
export const visitorBadgeItem='visitor-badge';
export const deskKey='roll-for-init.keepsakes.v1';
export const items=Object.freeze({
 mug:{group:'Management',kind:'relief',callback:'Dev is calling in that mug favor. Their paperwork is attached to this ticket.',name:'Dev’s NOT IT Mug',earned:'Dev slides over the NOT IT mug, turning the lettering toward you. “You’re on the rota now.”',
  story:'Dev flips this mug to NOT IT when a ticket has no owner. That tiny chip on the handle is from a run-in with the filing cabinet.',
  perk:'Softens your next ordinary setback.',use:'Dev takes the heat for one ordinary setback.',
  catch:'You owe Dev a favor. Their paperwork can come back in a later ticket.',
  spent:'You slide the mug back. Dev turns NOT IT toward the wall.',
  filed:'Dev wrote “I was there” on the ticket. On this desk, that counts as a sworn statement.'},
 clip:{group:'IT',kind:'careful',name:'The FINAL v7 Paperclip',earned:'A bent gold clip arrives on a sticky marked FINAL v7. Someone circled “FINAL” hard enough to tear it.',
  story:'It held the seventh final version of a contract that only needed one signature. The printer bent it into a lightning bolt.',
  perk:'Helps your next careful fix.',use:'Gives one careful fix a much better shot.',
  spent:'You straighten the lightning bolt into a service tool. It’s not going back on a memo.',
  filed:'Procurement would like to know why a paperclip appears under field repairs.'},
 key:{group:'Facilities',kind:'bold',callback:'Compliance wants your override note. Attach it before making another shortcut.',name:'The Key That Doesn’t Exist',earned:'The supervisor leaves an orange-tagged key on your desk. “You didn’t get that from me.”',
  story:'Three people told you this key didn’t exist. Two drew you a map to where it was kept.',
  perk:'Helps your next bold fix.',use:'Gives one bold fix a much better shot.',
  catch:'The override goes on your record, even if the fix fails. Expect a later audit.',
  spent:'You surrender the key. The orange tag sticks out of the return box, right next to your name on the sign-out sheet.',
  filed:'Compliance found an entry for a key that officially does not exist. They’ve opened a folder.'},
 ...extraItems,
 [visitorBadgeItem]:{group:'Interview',kind:'badge',name:'Visitor Badge',
  story:'Jules stamped this after your interview. It opens exactly zero doors, but it’ll get someone to answer the phone.',
  perk:'No passive perk.',use:'Show it for +2 on one ordinary roll. Natural 1s and 20s don’t use it up.',
  earned:'Jules lends you the Visitor Badge.',spent:'Reception initials the back. Keep the badge until it’s due.',
  filed:'Reception checked the sign-in sheet and agreed you were technically supposed to be there.'}
});
const valid=id=>typeof id==='string'&&Object.hasOwn(items,id);
const unique=xs=>[...new Set(Array.isArray(xs)?xs.filter(valid):[])];
const hasCatch=id=>valid(id)&&typeof items[id].catch==='string'&&!!items[id].catch;
const safeSource=src=>src&&typeof src.title==='string'&&typeof src.lead==='string'?{title:src.title.slice(0,100),lead:src.lead.slice(0,60)}:null;
export function cleanDesk(raw={}){
 return {held:unique(raw?.held).slice(0,deskLimit),seen:unique(raw?.seen),perk:valid(raw?.perk?.id)&&Number.isInteger(raw.perk.left)&&raw.perk.left>0&&raw.perk.left<=3?raw.perk:null,
  debts:(Array.isArray(raw?.debts)?raw.debts:[]).filter(d=>hasCatch(d?.id)&&Number.isInteger(d.wait)&&d.wait>=0&&d.wait<=2).slice(0,6),origins:Object.fromEntries(Object.entries(raw?.origins??{}).filter(([id,src])=>valid(id)&&safeSource(src)).map(([id,src])=>[id,safeSource(src)]))};
}
export const enabled=run=>run?.config?.keepsakes===true;
const groupFor=t=>/meeting|events|planetarium|auditorium/i.test(t.desk)?'Events':
 /break|facilities/i.test(t.desk)?'Facilities':
 /reception|front|onboarding|mailroom|not an it/i.test(t.desk)?'Front Desk':
 /finance|incident|management/i.test(t.desk)?'Management':'IT';
const stableKey=value=>{
 let hash=2166136261;
 for(const char of value)hash=Math.imul(hash^char.charCodeAt(0),16777619);
 return hash>>>0;
};
export function offerFor(t,index,run,desk){
 if(!enabled(run)||!t||index>=run.deck.length-1||run.entries.filter(e=>e.deskAward).length>=2)return '';
 const candidate=id=>id!==visitorBadgeItem&&!desk.held.includes(id)&&!run.entries.some(e=>e.deskAward===id);
 const group=groupFor(t);
 if(index<2&&!desk.seen.includes('mug')&&candidate('mug'))return 'mug';
 const pool=Object.keys(items).filter(id=>items[id].group===group&&candidate(id));
 const unseen=pool.filter(id=>!desk.seen.includes(id));
 const choices=unseen.length?unseen:pool;
 return choices.length?choices[stableKey(run.seed+':keepsake:'+t.id+':'+index)%choices.length]:'';
}
export const moveForItem=id=>['careful','bold','handoff'].includes(items[id]?.kind)?items[id].kind:'any';
const fits=(id,move)=>moveForItem(id)==='any'||moveForItem(id)===move;
export const dueDebt=desk=>desk.debts.find(d=>d.wait===0)?.id;
export function effects(desk,run,move,armed){
 if(!enabled(run))return null;
 const spent=valid(armed)&&desk.held.includes(armed)&&fits(armed,move)&&!run.entries.some(e=>e.deskPlay?.spent)?armed:null;
 const perk=!spent&&desk.perk&&fits(desk.perk.id,move)?desk.perk.id:null;
 return normalizePlay({spent,perk,debt:dueDebt(desk)});
}
export function normalizePlay(play){
 const out={};
 if(valid(play?.spent))out.spent=play.spent;
 else if(valid(play?.perk))out.perk=play.perk;
 if(hasCatch(play?.debt))out.debt=play.debt;
 return Object.keys(out).length?out:null;
}
export function deskModifiers(play,face,move){
 const safe=normalizePlay(play),id=safe?.spent??safe?.perk;
 const ordinary=face!==1&&face!==20, active=ordinary&&valid(id)&&fits(id,move), big=!!safe?.spent,kind=items[id]?.kind;
 return {bonus:active&&kind==='badge'&&big?2:active&&['careful','bold','handoff'].includes(kind)?(big?4:2):0, relief:active&&kind==='relief'?(big?3:1):0,trustBonus:active&&kind==='trust'?(big?3:1):0,
  audit:ordinary&&!!safe?.debt&&move==='bold'?1:0};
}
export function acceptItem(desk,id,retire,src){
 if(!valid(id)||desk.held.includes(id)||desk.held.length===deskLimit&&!desk.held.includes(retire))return desk;
 const source=safeSource(src);
 return {...desk,held:[...desk.held.filter(x=>x!==retire),id],seen:unique([...desk.seen,id]),perk:id===visitorBadgeItem?(desk.perk?.id===retire?null:desk.perk):{id,left:3},origins:{...desk.origins,...(source?{[id]:source}:{})}};
}
export function settleDesk(desk,play,award,src){
 let consumed=false;
 const debts=desk.debts.filter(d=>{if(!consumed&&d.wait===0&&d.id===play?.debt){consumed=true;return false;}return true;})
 .map(d=>({...d,wait:Math.max(0,d.wait-1)}));
 if(items[play?.spent]?.catch&&debts.length<6)debts.push({id:play.spent,wait:2});
 const next={...desk,debts,held:desk.held.filter(id=>id!==play?.spent||id===visitorBadgeItem),
  perk:desk.perk&&desk.perk.id!==play?.perk&&desk.perk.id!==play?.spent&&desk.perk.left>1?{...desk.perk,left:desk.perk.left-1}:null};
 return award&&next.held.length<deskLimit?acceptItem(next,award,null,src):next;
}
