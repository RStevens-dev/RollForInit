import {approaches} from './engine.mjs?v=chat-exit-2';
import {galaxyTicketId,galaxyTicket} from './galaxy-ticket.mjs';
import {linkedChoices} from './ticket-chains.mjs?v=chat-exit-2';
import {wildcardChoice} from './wild-tickets.mjs?v=chat-exit-2';
import {printerBrief,printerChoice} from './printer-trial.mjs?v=office-story-1';
import {classicTrialId} from './trial-bank.mjs?v=trial-tickets-1';
import {ticketWriting} from './ticket-writing.mjs';

const stakes={
 'The printer demands cyan':'Finance can’t sign off on the black-and-white packet until it’s printed.',
 'The legal-size traffic jam':'The only signed page of the contract is trapped in the rollers.',
 'The crooked name badges':'The people due at the door in six minutes need legible badges to get in.'
};
const isPrinterTrial=(ticket,mode)=>mode==='trial'&&ticket.id===classicTrialId;
export function ticketBrief(ticket,{mode='full'}={}){
 return isPrinterTrial(ticket,mode)?printerBrief:(ticketWriting(ticket)?.brief??(stakes[ticket.title]||ticket.brief));
}
export function ticketOptions(ticket,{mode='full'}={}){
 const edited=ticketWriting(ticket),printer=isPrinterTrial(ticket,mode);
 return approaches.map(a=>{
  const choice=wildcardChoice(ticket,a.id)??linkedChoices(ticket,a.id)??(printer?printerChoice(a.id):null);
  return {...a,action:choice?.action??(a.id==='careful'?ticket.safe:a.id==='bold'?ticket.bold:ticket.id===galaxyTicketId?galaxyTicket.handoff:'Hand off to '+ticket.lead),
   hint:edited?.hints?.[a.id]??choice?.hint??a.hint};
 });
}
