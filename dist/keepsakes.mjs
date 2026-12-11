export const deskStyles=['professional','cartoon','pencil'];
export const deskStyleNames={professional:'Professional',cartoon:'Cartoon',pencil:'Pencil Drawn'};
export const deskLimit=6;
export const deskKey='roll-for-init.keepsakes.v1';
export const items=Object.freeze({
 mug:{name:'Dev’s Spare Mug',earned:'Dev leaves their spare mug by your monitor.',perk:'Softens your next ordinary setback.',use:'Dev takes the heat for one ordinary setback.',catch:'You owe Dev a favor. Their paperwork can come back in a later ticket.'},
 clip:{name:'Bent Golden Paperclip',earned:'Someone from the copy room leaves you a bent golden paperclip.',perk:'Helps your next careful fix.',use:'Gives one careful fix a much better shot.'},
 key:{name:'Supervisor’s Override Key',earned:'The supervisor leaves you the override key. “Don’t make me ask.”',perk:'Helps your next bold fix.',use:'Gives one bold fix a much better shot.',catch:'The override goes on your record, even if the fix fails. Expect a later audit.'}
});
const valid=id=>typeof id==='string'&&Object.hasOwn(items,id);
const unique=xs=>[...new Set(Array.isArray(xs)?xs.filter(valid):[])];
export function cleanDesk(raw={}){
 return {held:unique(raw?.held).slice(0,deskLimit),seen:unique(raw?.seen),perk:valid(raw?.perk?.id)&&Number.isInteger(raw.perk.left)&&raw.perk.left>0&&raw.perk.left<=3?raw.perk:null,
  debts:(Array.isArray(raw?.debts)?raw.debts:[]).filter(d=>['key','mug'].includes(d?.id)&&Number.isInteger(d.wait)&&d.wait>=0&&d.wait<=2).slice(0,6)};
}
export const enabled=run=>run?.config?.keepsakes===true;
export function offerFor(t,index,run,desk){
 if(!enabled(run)||!t||index>=run.deck.length-1||run.entries.filter(e=>e.deskAward).length>=2)return '';
 const deskName=(t.desk??'').toLowerCase(), brief=[t.title,t.safe,t.bold].join(' ');
 const fits=/copier|printer|print|paper|mailroom|label/i.test(brief)?'clip':
 /access|door|badge|security|facilities|reception|building/i.test(deskName+' '+brief)?'key':t.rootId||index<3?'mug':'';
 return valid(fits)&&!desk.held.includes(fits)&&!run.entries.some(e=>e.deskAward===fits)?fits:'';
}
const fits=(id,move)=>id==='clip'?move==='careful':id==='key'?move==='bold':id==='mug';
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
 if(['key','mug'].includes(play?.debt))out.debt=play.debt;
 return Object.keys(out).length?out:null;
}
export function deskModifiers(play,face,move){
 const safe=normalizePlay(play),id=safe?.spent??safe?.perk;
 const ordinary=face!==1&&face!==20, active=ordinary&&fits(id,move), big=!!safe?.spent;
 return {bonus:active&&id!=='mug'?(big?4:2):0, relief:active&&id==='mug'?(big?3:1):0,
  audit:ordinary&&!!safe?.debt&&move==='bold'?1:0};
}
export function acceptItem(desk,id,retire){
 if(!valid(id)||desk.held.includes(id)||desk.held.length===deskLimit&&!desk.held.includes(retire))return desk;
 return {...desk,held:[...desk.held.filter(x=>x!==retire),id],seen:unique([...desk.seen,id]),perk:{id,left:3}};
}
export function settleDesk(desk,play,award){
 let consumed=false;
 const debts=desk.debts.filter(d=>{if(!consumed&&d.wait===0&&d.id===play?.debt){consumed=true;return false;}return true;})
 .map(d=>({...d,wait:Math.max(0,d.wait-1)}));
 if(items[play?.spent]?.catch&&debts.length<6)debts.push({id:play.spent,wait:2});
 const next={...desk,debts,held:desk.held.filter(id=>id!==play?.spent),
  perk:desk.perk&&desk.perk.id!==play?.perk&&desk.perk.id!==play?.spent&&desk.perk.left>1?{...desk.perk,left:desk.perk.left-1}:null};
 return award&&next.held.length<deskLimit?acceptItem(next,award):next;
}
