import {wildFollowUp} from './wild-tickets.mjs?v=office-story-1';

function disposition(entry){
 if(entry.label==='CLEAN HANDOFF')return 'handoff';
 if(entry.closed)return entry.approach==='bold'?'bold':'careful';
 if(entry.label==='WORKAROUND ONLY'||entry.label==='PARTIAL HANDOFF')return 'partial';
 return 'open';
}
const replyAll={
 careful:'Beck switched on moderation after your note. The last reply to the thread is still “please stop replying,” but now it’s safely in the approval queue.',
 bold:'Beck pinned your official update. A new reply asks everyone to read it. Beck has decided that counts as progress.',
 handoff:'Beck used the owner and next step you left. The thread is finally quiet, and nobody has asked you to circle back.',
 partial:'Beck is still waiting on a proper fix. A calendar invite titled “Reply-all prevention” has just gone to the entire office.',
 open:'The reply-all storm has returned as “FINAL PLEASE STOP.” Beck needs the next shift to take it from here.',
};
const deskLines={
 careful:'The handover has your fix and a way to check it. The incoming shift can get on with the new ticket.',
 bold:'The team was back to work quickly. The incoming shift is leaving your quick fix in place until someone can do a proper check.',
 handoff:'The new owner has picked it up. The incoming shift knows who to call instead of asking you to start over.',
 partial:'The temporary fix is in the handover. The incoming shift still needs to check what’s left.',
 open:'The issue is still on the board. The incoming shift puts it on the handover instead of opening a duplicate.',
};
export function lastTicketPayoff(run){
 if(run.deck.length!==10||run.entries.length<9||(run.ended&&run.entries.length<10))return null;
 const earlier=run.entries.slice(0,9).filter(e=>!e.id.startsWith('wild-'));
 const entry=earlier.find(e=>e.id==='d6-1')??earlier.findLast(e=>!e.closed&&e.label!=='CLEAN HANDOFF')??earlier.findLast(e=>e.label==='CLEAN HANDOFF')??earlier.at(-1);
 if(!entry)return null;
 const kind=disposition(entry),status={careful:'You left a tested fix.',bold:'You got them moving fast; the follow-up still matters.',handoff:'You left a clear owner and next step.',partial:'You bought time, not a resolution.',open:'You left it open, and the next shift still has work to do.'}[kind];
 return {
  label:run.config?.setting%5===3?'4:57 p.m. · Handover':'End-of-shift follow-up',
  line:entry.id==='d6-1'?replyAll[kind]:entry.title+': '+deskLines[kind],
  review:'On “'+entry.title+'” you chose to '+entry.action.charAt(0).toLowerCase()+entry.action.slice(1)+'. '+status
 };
}
export function sceneFollowUp(run){
 return wildFollowUp(run)??lastTicketPayoff(run);
}
