export const currentRules=2;
export const probationLimit=3;
export function probationState(run,face){
 if(run.config?.rules!==currentRules)return {strikes:0,ended:false,extraHelp:0};
 const strikes=face===20?0:(run.strikes??0)+Number(face===1);
 return {strikes,ended:strikes>=probationLimit,extraHelp:Number(face===20)};
}

const deskJokes={
 'Copy room':['The copier prints an out-of-office reply. It lists your extension.','The test page prints fine. It says “TEST FAILED” in a font you didn’t install.'],
 'Break room':['The machine offers you a cup of hot water and ten minutes of performance feedback.','Someone adds your fix to the fridge as an ingredient.'],
 'Meeting rooms':['The room joins the call as an attendee and declines to unmute.','The room is now booked for a meeting about why it’s always booked.'],
 'Network desk':['Everything reconnects except the team that opened the ticket. They’ve gone to lunch.','The network comes back long enough to submit a ticket about you.'],
 'Finance annex':['Finance tiers the outage under “miscellaneous” and asks for a receipt.','The spreadsheet has found a rounding error in your confidence.'],
 'Mailroom':['Your fix goes out for delivery. The tracking page says it’ll arrive yesterday.','A return label appears on your chair. No one will say who printed it.'],
 Facilities:['Facilities fixes the problem next door. Everyone congratulates you over the wall.','The replacement part arrives with an installation manual for a different building.'],
 'Service desk':['The ticket comes back as “Re: Re: Re: Quick question,” with its original issue removed.','The queue marks itself unavailable and refers you to the queue.'],
 Onboarding:['They issue a temporary badge to your temporary badge. Yours still doesn’t scan.','HR says they’re delighted to welcome you as soon as you finish the onboarding form that won’t load.'],
 'Incident desk':['The outage is briefly resolved when the incident channel goes down.','Someone schedules a five-minute follow-up. It has a pre-read and a lunch break.']
};
export function comicFailure(ticket,entry){
 const fallback=['The team agrees on a workaround: open a second ticket and link it to this one.','Your fix earns a meeting invite titled “Quick sync.” It has fourteen attendees.'];
 const lines=deskJokes[ticket.desk]??fallback;
 const index=(entry.face+['careful','bold','handoff'].indexOf(entry.approach)+Number(ticket.id.at(-1)||0)||0)%2;
 return lines[index];
}

export function formattedShiftCode(run){
 return (run.config?.wildEdition===2?'P6-':run.config?.queue?'P5-':run.config?.chains?'P4-':run.config?.wild?'P3-':run.config?.rules===currentRules?'P2-':'')+run.seed;
}
export function readShiftCode(raw){
 const match=String(raw).trim().toUpperCase().match(/^(P[23456]-)?([A-F0-9]{12})$/);
 return match?{seed:match[2],...(match[1]?{rules:currentRules}:{}),...(['P3-','P4-','P5-','P6-'].includes(match[1])?{wild:true}:{}),...(match[1]==='P4-'?{chains:true}:{}),...(['P5-','P6-'].includes(match[1])?{queue:true}:{}),...(match[1]==='P6-'?{wildEdition:2}:{})}:null;
}
