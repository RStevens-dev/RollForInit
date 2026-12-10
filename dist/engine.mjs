import {tickets, scenes, reactions} from './tickets.mjs';
export {tickets, scenes};
export const totalPaths=tickets.reduce((n,t)=>n+t.beats.length,0);
export const rollDie=(rng=Math.random)=>1+Math.floor(rng()*20);
export const tier=n=>n===1?'Critical failure':n<=5?'Disaster':n<=10?'Trouble':n<=15?'Complication':n<=19?'Breakthrough':'Natural twenty';
export function begin(ticket,face){
 if(!Number.isInteger(ticket)||!tickets[ticket]||!Number.isInteger(face)||face<1||face>20)throw Error('Invalid opening');
 return {ticket,face,stage:0,fix:face<=5?0:face<=14?1:2,heat:face<=5?3:face<=14?2:1,trust:face>=16?2:1,history:[]};
}
export function step(run,choice,face){
 const row=scenes[run.stage]?.options[choice];
 if(!row||!Number.isInteger(face)||face<1||face>20)throw Error('Invalid check');
 const [name,skill,,r,p,t]=row;
 const bonus=skill==='Wits'?Math.min(3,run.fix):skill==='Nerve'?Math.min(3,run.trust):Math.max(0,3-run.heat);
 const total=face+bonus;
 const result=face===20||face!==1&&total>=15?0:face!==1&&total>=9?1:2;
 const clamp=n=>Math.min(12,Math.max(0,n));
 const fix=clamp(run.fix+(result===0?r:result===1?Math.floor(r/2):0));
 const heat=clamp(run.heat+(result===0?-1:result===1?1:3)+(skill==='Nerve'&&choice===1&&run.stage===1?1:0));
 const trust=clamp(run.trust+(result===0?t:result===1?Math.floor(p/3):t<0?t:0)-(result===2?1:0));
 const entry={name,skill,face,bonus,total,result,text:reactions[run.stage][skill][result]};
 return {...run,fix,heat,trust,stage:run.stage+1,history:[...run.history,entry]};
}
export function ending(r){
 if(r.fix>=6&&r.trust>=4)return ['Office Legend','The fix holds. The next person has instructions. For once, nobody needs to know your personal number.'];
 if(r.fix>=6&&r.heat<=6)return ['Ticket Closed','The fix survives the retest. You close the ticket and leave before anyone can offer you another one.'];
 if(r.fix>=6)return ['It Works. Don’t Ask.','The office is back on its feet. Your inbox, on the other hand, has acquired a lasting problem.'];
 if(r.trust>=5)return ['Best Handoff','It isn’t fully fixed, but the next shift has a plan, a record, and a good reason not to repeat your decisions.'];
 if(r.fix>=3)return ['Temporary Workaround','Everyone can finish the day. Somewhere, a new ticket is already being drafted.'];
 return ['Escalated to Monday','You did not fix it. You did leave enough evidence that nobody can claim it was working when you got there.'];
}
