// Presentation only: the game commits the seeded result before this runs.
export function rollCue(entry,{filed=false,ended=false,priorStrikes=0}={}){
 if(entry.face===1){
  return {kind:'one',stamp:filed?(ended?'Off the queue':'HR warning'):'Critical miss',duration:840,cleared:0};
 }
 if(entry.face===20){
  const cleared=filed?priorStrikes:0;
  return {kind:'twenty',stamp:cleared?'Record cleared':'Natural 20',duration:1010,cleared};
 }
 const stamp=entry.closed?'Ticket closed':entry.label==='CLEAN HANDOFF'?'Handed off':entry.label.includes('SETBACK')?'Still open':'Workaround filed';
 return {kind:'standard',stamp,duration:570,cleared:0};
}
export function throwPose(progress,width,height,kind){
 const t=Math.max(0,Math.min(1,progress));
 const left=1-t, remaining=left**2.1;
 const rare=kind!=='standard', big=kind==='twenty';
 return {
  x:width*(.5-.38*remaining),
  y:height*(.48-Math.abs(Math.cos(t*Math.PI*(rare?2.7:2.25)))*remaining*(big?.30:.23)),
  ax:(rare?10.8:6.4)*remaining,
  ay:(rare?17:10.2)*remaining,
  az:(kind==='one'?-.9:.77)*remaining,
  radius:Math.min(width,height)*.39*(1-remaining*.34),
  shadow:1-Math.abs(Math.cos(t*Math.PI*(rare?2.7:2.25)))*remaining*.48
 };
}

export function priorWarnings(entries){
 let strikes=0;
 for(let i=entries.length-2;i>=0;i--){
  if(entries[i].face===20)break;
  if(entries[i].face===1)strikes++;
 }
 return strikes;
}
