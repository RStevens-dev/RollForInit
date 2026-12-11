// Store only a coarse story setting. No timestamp, timezone, or geolocation leaves the browser.
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const periods=['after hours','morning','lunch hour','afternoon','evening'];
export const validSetting=n=>Number.isInteger(n)&&n>=0&&n<35;
export const fridaySetting=28; // Friday afternoon, presented as the named 4:57 edition.
export function localSetting(now=new Date()){
 const hour=now.getHours();
 return now.getDay()*5+(hour<7||hour>=20?0:hour<11?1:hour<14?2:hour<17?3:4);
}
const starts=[
 'The Sunday skeleton crew has one rule: if it can wait until Monday, it already has.',
 'The weekend backlog has been promoted to Monday’s agenda.',
 'Yesterday’s temporary fixes are now part of Tuesday’s workflow.',
 'Someone has put “halfway there” on Wednesday’s office calendar. There is no end time.',
 'Thursday has two deadlines: the one in the calendar and the one everyone just remembered.',
 'Friday’s handover document has a lot of headings and not much under them.',
 'The Saturday crew is down to one person with keys and whoever answered the desk phone.',
];
const moves=[
 ['Security is your first call, mostly because they’re the only ones who pick up.','The night crew left a note under your keyboard. It starts “Sorry.”'],
 ['The first people in are already asking whether anyone else has reported it.','The coffee is fresh. The handover notes are not.'],
 ['The person who knows the answer has stepped out for lunch.','Someone has marked the ticket “quick before lunch.” It’s already lunch.'],
 ['One more meeting just got added to the afternoon. Nobody moved anything to make room.','The afternoon handover is coming up, and everyone wants their item off the list.'],
 ['The cleaning crew is working around somebody’s unfinished meeting.','The last few people in the office are wearing their coats indoors.']
];
const desks={
 'Copy room':['The copy-room light is off, but the job light isn’t.','The morning print queue already reaches the corridor.','Someone left half a sandwich on the copier lid.','The afternoon courier is making one last round.','The copy room smells like warm toner and nobody’s there.'],
 'Break room':['There’s one clean mug in the building. Security knows where.','There’s a line for coffee and a shorter line to file a complaint about it.','The break room is at capacity and the sink isn’t helping.','There’s just enough coffee left for the person who says they’re making more.','The cleaning crew put the chairs up around the last person at the table.'],
 'Meeting rooms':['The empty boardroom is still listed as occupied.','The first presenter is standing at the door holding a cable.','The lunch-and-learn has neither lunch nor slides yet.','The next meeting is already waiting in the hallway.','A remote attendee is the only person who hasn’t left the meeting.'],
 'Network desk':['The network desk is down to a pager and a chair that squeaks.','Every reconnect notification has arrived at once.','The only free place to test a device is next to the vending machine.','People want to know if they can take their laptops home yet.','An unattended status screen is the brightest thing on the floor.'],
 'Finance annex':['The batch job has the floor to itself.','Finance wants a number before their first meeting.','Finance is eating at their desks, which is bad news for everyone.','The export has to beat the next sign-off.','Finance left one person behind to watch a progress bar.'],
 Mailroom:['Everything after the evening pickup goes in the same lonely basket.','The morning delivery has taken up the entire sorting table.','The mailroom bell says BACK IN FIVE. No one has signed it.','The last pickup is getting close enough for Len to check the clock twice.','One box is still on the outbound shelf. Nobody admits it’s theirs.'],
 Facilities:['Security has the keys. Facilities left the radio on its charger.','The first facilities round hasn’t made it to your floor.','The spare keys are in a locker whose owner is at lunch.','Facilities is trying to finish its last walk-through.','The lights keep switching off in rooms with people still in them.'],
 'Service desk':['Voicemail is doing most of the work.','The desk phone beats you to the first sip of coffee.','The lunch cover is answering two extensions.','The afternoon queue is full of tickets described as “before you go.”','The day team left one note and it says “see chat.”'],
 Onboarding:['The visitor badges are back in their drawer, apart from one.','The new starters have arrived before their accounts.','The sign-in sheet is under a stack of lunch menus.','The last person in orientation has three more questions.','Someone left the welcome slide up after the room emptied.'],
 'Incident desk':['The on-call handover starts with “you might see an alert.”','The morning status update is already a draft.','An alert goes off just as the shift lead unwraps lunch.','The handover has one empty box marked OWNER.','The incident channel is quiet enough for a single notification to sound serious.'],
};
export function officeContext(config,ticket,index=0){
 const slot=config?.setting;
 if(!validSetting(slot))return null;
 const day=Math.floor(slot/5),part=slot%5;
 const label=config.mode==='friday'?'Friday · 4:57 p.m.':days[day]+' · '+periods[part];
 let line;
 if(index===0)line=starts[day]+' '+moves[part][0];
 else if(day===0||day===6)line=index%2?'The weekend duty phone is still ringing. Everyone else has their notifications off.':'There’s one duty contact on the weekend roster. It’s you until someone answers.';
 else line=desks[ticket.desk]?.[part]??moves[part][index%2];
 return {label,line};
}
export function timeAwareBrief(config,ticket,brief){
 // The original exact-link printer story still starts at 4:57. A new trial can happen any time.
 return config?.mode==='trial'&&ticket.id==='d1-1'&&validSetting(config.setting)?brief.replace(/^It’s 4:57\. /,''):brief;
}
