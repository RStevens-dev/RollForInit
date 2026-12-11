// A separate deck variant, not an extra roll. P3 seeds freeze the ticket and its return slot.
const rows=[
 ['goose','A goose has checked in for orientation','There’s a goose in reception. Jules printed it a visitor badge because that was the only procedure anyone could find.', 'Jules',10,[
  ['Reserve it a quiet room and call animal services','The goose goes out with animal services. It leaves reception without validating parking.','The goose refuses its meeting room and claims the visitor sofa.','Reception got the visitor badge back. The goose has been marked “did not attend.”','Jules has moved check-in away from the sofa. The goose is still holding office hours.'],
  ['Announce that the goose is the regional director','The entire lobby parts for the regional director, which follows a trail of crackers straight outside.','The actual regional director hears your announcement and asks which goose is replacing them.','The real director has asked for a copy of the goose’s org chart.','HR wants you to clarify whether “regional director” is a species or a title on the visitor form.'],
  ['Ask Jules to run a formal visitor escort','Jules accepts the escort and tells the office to leave the goose alone while help is on the way.','Jules is on another call. The goose considers the rope barrier a suggestion.','Jules filed an escort report. Under ID checked, they wrote “visually, yes.”','Jules asks if you can talk the goose out of the express check-in line.'],
 ]],
 ['cake','The farewell cake says WELCOME BACK','The cake is for an employee on their last day. Their name is correct. The bakery has also included two tiny icing keys to the building.', 'Sol',11,[
  ['Turn the wrong icing into an office skyline','The correction looks intentional if nobody looks at the west side of the building.','Your frosting skyline leans into the employee’s name.','Sol sends you the group photo. Your skyline has become the department chat banner.','The guest of honor takes the skyline home in three separate containers.'],
  ['Stage a surprise rehire so the cake is technically right','Their team plays along for fourteen seconds. Everybody gets cake and nobody has to log into payroll.','People Ops asks you to stop onboarding the person they finished offboarding this morning.','The team asks if cake is now mandatory for all rehiring.','Payroll asks if a verbal offer over buttercream counts as a contract.'],
  ['Put Sol in charge of the goodbye speech','Sol promises to read the card out loud so nobody has to look directly at the cake.','Sol is looking for a microphone. The icing is sitting right beside it.','Sol saved you a slice. It just says “BACK.”','Sol forwarded you a photo titled “Before anyone had time to intervene.”'],
 ]],
 ['plant','The office ficus has a better desk than you','The ficus is in the only free workstation. Someone put a nameplate in its pot and now the seating map gives it a window.', 'Mina',10,[
  ['Find it a sunny spot that isn’t a workstation','The ficus gets daylight and the new hire gets a monitor. Nobody files an appeal.','The proposed spot is reserved for a different plant with seniority.','Mina says the ficus has adjusted to the move. It’s the first smooth transfer this quarter.','Facilities found a second nameplate in the pot. Apparently it chairs the plants committee.'],
  ['Offer the ficus a corner office in exchange for its desk','The ficus accepts, or at least doesn’t object, and the workstation is yours.','You move the ficus into a corner. An executive comes back from lunch and asks why their office has leaves.','Two teams have submitted transfer requests to report to the ficus.','Someone added “Do not report to the ficus” to the org chart.'],
  ['Ask Mina to mediate the seating dispute','Mina takes the case and blocks out a desk humans can use meanwhile.','Mina asks for a diagram. The diagram has the ficus listed as a stakeholder.','Mina has signed the seating plan. The ficus initialed it by dropping a leaf.','Mina sent a meeting invite titled “Plant With Competing Priorities.”'],
 ]],
 ['mug','The break-room mug has legal representation','Two departments claim the same mug. One has attached a declaration of ownership. The mug says BEST DAD, which neither department has ruled out.', 'Mina',12,[
  ['Offer matched replacement mugs and retire the original','Both departments accept. The original goes into a cupboard labeled NOT EVIDENCE.','One department wants the mugs to be matched in spirit, not just size.','The first matching mugs arrived. Both departments have asked you to mark whose is whose.','The original mug has disappeared from the cupboard. Legal has asked any witnesses to come forward.'],
  ['Put the mug on trial in the break room','The mug is acquitted. Both departments agree to stop filing exhibits and go back to work.','The jury requests coffee and is reluctant to touch the evidence.','The break room framed the verdict. Nobody will admit to writing the dissent.','Someone has appealed to a higher cupboard.'],
  ['Hand Mina the mug and both witness statements','Mina opens a lost-property case with an owner and a return date.','Mina takes the statements but politely leaves the wet exhibit on the counter.','Lost property has logged the mug as “one, disputed.”','Mina wants an original copy of whatever was in the mug.'],
 ]],
 ['mascot','There are two office mascots and one costume','The morale committee booked a mascot, then the other morale committee booked a second. Both adults are waiting by one enormous foam head.', 'Kim',11,[
  ['Put one mascot on introductions and one on the photo line','Both get a recognizable job. The foam head only has to make one appearance.','Both insist on introductions. Nobody volunteered to shorten the agenda.','Kim’s photo line moved faster than registration. The mascots have asked to be booked as a pair.','Kim sent the revised agenda. The first item is “introductions, plural.”'],
  ['Announce a mascot tag-team championship','The committee gets a photo of the title handover. Nobody has to share the head at the same time.','Someone starts printing championship brackets before you can explain it’s a joke.','A trophy made from a stapler is now in the lobby display case.','The conference room is booked for the championship rematch. It is an all-day event.'],
  ['Ask Kim to do a mascot handover at the curtain','Kim takes responsibility for who wears the head and when. Both mascots get a cue sheet.','Kim is stuck at the photo backdrop. The head is looking at you expectantly.','Kim left a cue sheet at the curtain. The head gets its own lunch break.','Kim left the foam head on your desk with a note: “You’re understudy.”'],
 ]],
 ['chat-exit','The joke left the room','A coworker takes a cheap shot in the team chat, types “*leaves the room*,” and signs off. The office bot treats it like a resignation and sends an exit survey. The person on the receiving end asks for one thing: please don’t make them sit through a meeting about it.', 'Sam, team moderator',11,[
  ['Ask for an apology without the word “if”','The coworker sends a short apology without qualifications. Sam closes the survey. Its only response was “Still employed.”','The apology begins “If anyone.” Sam sends it back with those two words highlighted. The survey sends a reminder.','Sam says the apology landed. The exit survey has been repurposed: “How would you rate your return to the room?”','The coworker submits apology_FINAL_v3. It’s down to one “if,” but it’s in the subject line.'],
  ['Cancel the survey and reset the channel without quoting the joke','You cancel the survey and post a short reset. The channel goes back to arguing over who moved the stapler.','You cancel the survey, but the bot interprets “reset” as “reopen.” It asks everyone for a second exit interview.','The bot now asks people to confirm they’re quitting before it sends the survey. Three people have clicked “Not today.”','Sam has turned the bot off. It sent a feedback survey about being turned off.'],
  ['Send Sam the message link privately','Sam takes ownership and starts a private follow-up. Nobody has to watch the joke get re-enacted in a meeting.','Sam is away. The backup moderator asks for a screenshot in the public channel. You leave the link in the private queue instead.','Sam closes the public thread with “Handled privately.” It is the shortest moderator update anyone can remember.','The backup moderator has finally found the queue. Their first reply is “Do we still need the exit survey?”'],
 ]],
];
const cards=Object.fromEntries(rows.map(([key,title,brief,lead,difficulty,choices])=>['wild-'+key,{id:'wild-'+key,title,brief,lead,difficulty,desk:'Not an IT ticket',choices}]));
export const wildTickets=Object.freeze(Object.values(cards));
const currentIds=wildTickets.map(card=>card.id);
const legacyIds=currentIds.filter(id=>id!=='wild-chat-exit');
const approaches=['careful','bold','handoff'];
export const wildTicket=id=>Object.hasOwn(cards,id)?cards[id]:undefined;
function draw(seed,label,size){
 let h=2166136261;
 for(const char of seed.toUpperCase()+':'+label)h=Math.imul(h^char.charCodeAt(0),16777619);
 h^=h>>>16; h=Math.imul(h,0x7feb352d); h^=h>>>15; h=Math.imul(h,0x846ca68b); h^=h>>>16;
 return (h>>>0)%size;
}
export function wildcardPlan(seed,edition){
 const ids=edition===2?currentIds:legacyIds;
 if(draw(seed,'wild-enable-v1',5)>=3)return null;
 const at=1+draw(seed,'wild-position-v1',4),delay=2+draw(seed,'wild-return-v1',3);
 return {id:ids[draw(seed,'wild-ticket-v1',ids.length)],at,delay,followAt:at+delay};
}
export function withWildcard(seed,deck,edition){
 const plan=wildcardPlan(seed,edition);
 return plan?deck.map((id,index)=>index===plan.at?plan.id:id):deck;
}
const win=entry=>entry.closed||entry.label==='CLEAN HANDOFF';
const chatExitHints={
 careful:'Ask the poster to own it. Less likely to draw a crowd.',
 bold:'Stop the bot fast, but a public reset can backfire.',
 handoff:'Keep it private and give the follow-up an owner.'
};
export function wildcardChoice(ticket,approach){
 const row=wildTicket(ticket.id)?.choices[approaches.indexOf(approach)];
 return row&&{action:row[0],hint:ticket.id==='wild-chat-exit'?chatExitHints[approach]:{careful:'Lower risk. A defensible plan.',bold:'Harder check. Get the whole office involved.',handoff:'Give it a named owner; it stays open.'}[approach]};
}
export function wildcardOutcome(ticket,entry){
 const row=ticket.choices[approaches.indexOf(entry.approach)];
 return {...entry,action:row[0],summary:row[win(entry)?1:2]};
}
export function wildFollowUp(run){
 if(!run.config?.wild)return null;
 const plan=wildcardPlan(run.seed,run.config.wildEdition);
 if(!plan||run.ended||run.entries.length!==plan.followAt)return null;
 const entry=run.entries[plan.at];
 if(entry?.id!==plan.id)return null;
 const row=wildTicket(entry.id).choices[approaches.indexOf(entry.approach)];
 return {label:'Not an IT ticket · Update',line:row[win(entry)?3:4]};
}
