export const galaxyTicketId='galaxy-planetarium';
export const galaxyTicket=Object.freeze({
 id:galaxyTicketId, title:'The planetarium lost its stars',
 desk:'Outreach · Planetarium', lead:'Nora, projection', icon:'✦', difficulty:12,
 brief:'Nora has a school group on the last bus of the evening. The dome is black. Six minutes until the kids have to leave, and one of them brought a hand-drawn map of Saturn.',
 safe:'Load the verified star field from the booth backup',
 bold:'Bypass the show console and run a live sky',
 handoff:'Let Nora take the booth and set up an offline projector'
});
const stories={
 careful:['The stars come back in the right order. A kid points to Saturn before Nora can say its name.','The backup boots to a slideshow of last year’s staff picnic. Nora grabs a marker and starts with Orion.'],
 bold:['The dome lights up just as Nora says “look up.” For once, the timing looks intentional.','The dome boots upside down and puts Saturn under the audience. One kid asks if that’s what Australia feels like.'],
 handoff:['Nora gets a small star field on the wall. It isn’t the dome, but the kids stay until the driver comes inside.','The spare projector only takes VGA. Nora borrows the hand-drawn Saturn map and gives a surprisingly good tour.']
};
export function galaxyOutcome(entry){
 return {...entry,action:entry.approach==='handoff'?galaxyTicket.handoff:entry.action,summary:stories[entry.approach][entry.closed||entry.label==='CLEAN HANDOFF'?0:1]};
}
