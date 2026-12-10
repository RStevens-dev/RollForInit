// Project the saved shift into the desk’s visible progress.
export function shiftOverview(run) {
 if(!run)return {attempted:0,closed:0,total:10,remaining:10,state:'Not started'};
 const attempted=run.entries.length,total=run.deck.length;
 const closed=run.entries.filter(e=>e.closed).length;
 return {attempted,closed,total,remaining:total-attempted,state:run.ended?'Ended early':attempted===total?'Complete':'In progress'};
}

export function progressSegments(attempted,total){
 return Array.from({length:total},(_,i)=>i<attempted?'done':i===attempted?'current':'');
}

// A saved final roll is still worth returning to until its review is shown.
export function deskFocus(run,phase='ticket'){
 if(!run)return 'onboarding';
 if(phase==='result'||!run.ended&&run.entries.length<run.deck.length)return 'resume';
 return 'after-shift';
}

export function nextAssignment(run,{dailyStarted=false,fridayStarted=false}={}){
 if(!run||run.config.mode==='trial')return 'full';
 if(!dailyStarted)return 'daily';
 return fridayStarted?'full':'friday';
}

export function ticketDisposition(entry){
 if(entry.closed)return 'Ticket closed';
 if(entry.label==='CLEAN HANDOFF')return 'Still open · handed off to a new owner';
 if(entry.label==='PARTIAL HANDOFF')return 'Still open · handoff needs follow-up';
 if(entry.label==='WORKAROUND ONLY')return 'Still open · workaround in place';
 return 'Still open · left for follow-up';
}
