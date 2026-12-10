// The overview is a view of the existing saved shift, not a second progress store.
export function shiftOverview(run) {
 if(!run)return {processed:0,total:10,remaining:10,state:'Not started'};
 const processed=run.entries.length,total=run.deck.length;
 return {processed,total,remaining:total-processed,state:processed===total?'Complete':'In progress'};
}

export function progressSegments(processed,total){
 return Array.from({length:total},(_,i)=>i<processed?'done':i===processed?'current':'');
}
