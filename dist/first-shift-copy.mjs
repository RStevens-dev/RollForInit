// Explanations use the recorded check but never print modifiers or thresholds.
function tier(total,target){
 return total>=target?2:total>=target-3?1:0;
}
export function trialRollExplanation(entry){
 if(!entry)return '';
 const {face,assist,total,target,approach}=entry;
 if(face===1)return assist?'Dev helped, but a natural 1 still fails the check.':'A natural 1 fails the check, no matter which response you pick.';
 if(face===20)return assist?'A natural 20 succeeds on its own. Dev’s help didn’t change this check.':'A natural 20 succeeds on the response you picked.';
 const actual=tier(total,target);
 if(assist){
  const without=tier(total-3,target);
  if(actual>without)return actual===2?(approach==='handoff'?'Dev’s help made the handoff stick.':'Dev’s help made the difference. The fix worked.'):'Dev’s help turned a setback into partial progress.';
  if(actual===2)return approach==='handoff'?'Dev backed you up. This handoff would have stuck either way.':'Dev backed you up. This fix would have worked either way.';
  return actual===1?'Dev helped, but the roll only got you part of the way.':'Dev helped, but it wasn’t enough for this response.';
 }
 if(actual===2)return approach==='handoff'?'The handoff worked. Someone owns the ticket now, but it isn’t fixed yet.':'The roll was enough for the response you picked.';
 if(actual===1)return 'The roll got you part of the way. Calling Dev before rolling can help on a tougher check.';
 return 'The roll wasn’t enough for this response. Calling Dev before rolling can improve your chances.';
}

export function firstBadgeHint(run,badge,{held=false,testing=false,armed=false}={}){
 if(testing||run?.config?.mode!=='full'||run.config.queueOwned!==true||
    run.entries.length!==0||!badge||badge.used||badge.tickets.length!==0||!held)return '';
 return armed?'Ready for your next ordinary roll.':'Use it for +2 on one ordinary roll.';
}

const quote=s=>'“'+s+'”';
const actionText=s=>s.replace(/[.!?]+$/,'');
/** Write from the actual log. The caller supplies the real cross-shift queue. */
export function reviewDebrief(run,{caseKey=e=>e.id,queued=()=>false}={}){
 const entries=(run?.entries??[]).filter(e=>e.title&&e.action);
 const closed=entries.find(e=>e.closed&&e.approach==='careful')??entries.find(e=>e.closed);
 const handoff=entries.find(e=>e.label==='CLEAN HANDOFF');
 const win=closed
  ?'You closed '+quote(closed.title)+'. Good call: '+actionText(closed.action)+'.'
  :handoff?'You got '+quote(handoff.title)+' to someone who could take it from there.':'';
 // Don’t call the earlier chapter open if the latest recorded case resolved.
 const seen=new Set();
 const open=entries.slice().reverse().filter(e=>{
  const key=caseKey(e);
  if(seen.has(key))return false;
  seen.add(key);return !e.closed;
 });
 const looseEnd=open.find(queued)??open.find(e=>e.label!=='CLEAN HANDOFF')??open[0];
 let next='';
 if(looseEnd){
  const title=quote(looseEnd.title);
  next=queued(looseEnd)?'I’ve queued a follow-up on '+title+'.':
   looseEnd.label==='CLEAN HANDOFF'?'You handed off '+title+'. The new owner still has it open.':title+' is still open in your log.';
 }else if(closed)next='Nothing left open from this shift.';
 return {win,next};
}
