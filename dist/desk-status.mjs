// The overview is a view of the existing saved shift, not a second progress store.
export function shiftOverview(run) {
 if(!run)return {processed:0,total:10,remaining:10,state:'Not started'};
 const processed=run.entries.length,total=run.deck.length;
 return {processed,total,remaining:total-processed,state:run.ended?'Ended early':processed===total?'Complete':'In progress'};
}

export function progressSegments(processed,total){
 return Array.from({length:total},(_,i)=>i<processed?'done':i===processed?'current':'');
}

// A saved final roll is still worth returning to until its review is shown.
export function deskFocus(run,phase='ticket'){
 if(!run)return 'onboarding';
 if(phase==='result'||!run.ended&&run.entries.length<run.deck.length)return 'resume';
 return 'after-shift';
}

export function nextAssignment(run,{dailyCode}={}){
 if(!run||run.config?.mode==='trial')return 'full';
 if(run.config?.mode==='daily'&&run.seed===dailyCode)return 'friday';
 return 'daily';
}
