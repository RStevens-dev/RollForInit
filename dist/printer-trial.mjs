// The trial gets its own writing. It does not change the route, roll, or score.
export const printerBrief='It’s 4:57. Finance needs one signed page. The printer says CYAN. The page is black and white.';
export const printerLead='Dev: Finance is still upstairs. You’ve got time to try one thing.';
const copy={
 careful:{
  action:'Force black-and-white',hint:'Avoid the executive floor. The printer has to accept the override.',
  lines:[
   'The printer accepts the override and prints a full-color help page about why it cannot print in color.',
   'The override gets you past CYAN. Now the screen says LOAD CYAN.',
   'The text comes out legible. The signature line stops at the right-hand margin. Finance can check the wording but still can’t sign.',
   'One black-and-white page slides out. Finance signs it against the top of the copier.',
   'The page comes out clean. A second page follows: an apology, in black and white.'
  ]
 },
 bold:{
  action:'Use the executive printer',hint:'Skip the jam. You’ll have to get the page off the executive floor.',
  lines:[
   'You send one copy. It comes out beneath the CEO’s boarding pass. Her assistant brings both down and asks which one you’re on.',
   'The executive printer accepts the job. Your badge does not accept the executive floor.',
   'An assistant reads the totals to Finance over the phone. The original is still sitting on the executive floor.',
   'The printout is waiting in the tray. You bring it downstairs before anyone asks who added the executive printer.',
   'The executive assistant brings the page down already signed. Apparently the CFO was standing at the printer too.'
  ]
 },
 handoff:{
  action:'Give Mina the jam ticket',hint:'Get an owner and a plan. It won’t get Finance the page before five.',
  lines:[
   'You tape the ticket to the printer. It falls halfway into the paper tray. Mina calls to ask whether that counts as a second incident.',
   'Mina is on another floor. Your note pins the fault down, but there’s nobody at the copier yet.',
   'Mina has the machine number and the job. She calls back to ask which tray was selected.',
   'Mina takes the ticket and tells Finance when she’ll be there. Nobody wastes the next ten minutes trying the override again.',
   'Mina pulls up beside you with the right toner, a cart, and a case number. Finance finally knows exactly who to bother.'
  ]
 }
};
export function printerChoice(id){const c=copy[id];return c&&{action:c.action,hint:c.hint};}
export function printerOutcome(entry){
 const c=copy[entry.approach];if(!c)throw Error('Unknown printer response');
 const tier=entry.face===1?0:entry.face===20?4:entry.label==='WORKAROUND ONLY'||entry.label==='PARTIAL HANDOFF'&&entry.total>entry.target-3?2:entry.closed||entry.label==='CLEAN HANDOFF'?3:1;
 return {...entry,action:c.action,summary:c.lines[tier]};
}
export const rollMath=e=>'Rolled '+e.face+' + '+e.bonus+' = '+e.total+'. Needed '+e.target+'.';

export function trialOffer(entry,{resume=false}={}){
 const opening=entry.id&&entry.id!=='d1-1'?(entry.closed?'You closed the ticket. Dev would love to show you the rest of the property.':
  entry.label==='CLEAN HANDOFF'?'You found someone to own the ticket. Dev is choosing to call that leadership potential.':
  'The ticket is still open. Somehow, Dev would still like to show you the rest of the office.'):entry.closed?'Finance got its page. Dev would love to show you the rest of the property.':
  entry.label==='CLEAN HANDOFF'?'Mina has the ticket. Dev is choosing to call that leadership potential.':
  'The printer is still making demands. Somehow, Dev would still like to show you the rest of the office.';
 return {
  opening,
  detail:resume?'Your full shift is right where you left it. The office comes as-is.':'Ten tickets and a shot at a permanent badge. The office comes as-is.',
  action:resume?'Resume my full shift':'Clock in for the full shift'
 };
}
